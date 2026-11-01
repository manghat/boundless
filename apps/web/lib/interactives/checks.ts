/**
 * The deterministic checks every interactive passes before anything else sees
 * it (#242): zod; plots sampled at every slider setting; stepper consistency;
 * unique sortOrMatch items; figure shapes on the canvas at the default
 * setting; and each param changes something, unless it is named as the
 * contrast. Then `sampleValues`, the worked-out numbers the teaching check
 * reads alongside the spec.
 */
import { compileExpr, evalExpr, ExprError, RESERVED_NAMES } from "./expr";
import { shapeHasSize, shapeNumbers, shapePoints, type Vars } from "./geometry";
import { interactive, type Figure, type Interactive, type Param, type Plot, type SortOrMatch, type Stepper } from "./schema";

export type CheckResult = { ok: true; interactive: Interactive } | { ok: false; reasons: string[] };

const MAX_REASONS = 8;
/** Steps sampled along one slider; a slider with more is sampled evenly, ends included. */
const MAX_SWEEP = 101;
/** x samples across a plot. */
const PLOT_XS = 41;
/** A curve may be undefined over at most this share of its samples. */
const MAX_UNDEFINED = 0.2;

/** zod, then the deterministic checks. Reasons are short and recorded with a drop. */
export function checkInteractive(raw: unknown): CheckResult {
  const r = interactive.safeParse(raw);
  if (!r.success) return { ok: false, reasons: r.error.issues.slice(0, MAX_REASONS).map((i) => `zod ${i.path.join(".") || "(root)"}: ${i.message}`) };
  const w = r.data;
  const reasons = [...new Set(kindChecks(w))].slice(0, MAX_REASONS);
  return reasons.length ? { ok: false, reasons } : { ok: true, interactive: w };
}

function kindChecks(w: Interactive): string[] {
  switch (w.kind) {
    case "plot": return checkPlot(w);
    case "stepper": return checkStepper(w);
    case "sortOrMatch": return checkSortOrMatch(w);
    case "figure": return checkFigure(w);
  }
}

// ---------------------------------------------------------------------------
// Slider settings
// ---------------------------------------------------------------------------

/** Every param at its starting value. */
export function paramDefaults(params: readonly Param[]): Record<string, number> {
  return Object.fromEntries(params.map((p) => [p.name, p.value]));
}

/** Every value a slider can take (sampled evenly past MAX_SWEEP), its start included. */
function sliderValues(p: Param): number[] {
  const n = Math.floor((p.max - p.min) / p.step + 1e-9);
  const idx = n + 1 <= MAX_SWEEP ? Array.from({ length: n + 1 }, (_, i) => i) : Array.from({ length: MAX_SWEEP }, (_, i) => Math.round((n * i) / (MAX_SWEEP - 1)));
  const vals = idx.map((i) => Number((p.min + i * p.step).toPrecision(12)));
  return [...new Set([...vals, p.max, p.value])];
}

/**
 * The settings sampled: each slider through every value with the others at
 * their start, plus every combination of min, start and max.
 */
function sliderSettings(params: readonly Param[]): Record<string, number>[] {
  const d = paramDefaults(params);
  const out: Record<string, number>[] = [d];
  for (const p of params) for (const v of sliderValues(p)) out.push({ ...d, [p.name]: v });
  let corners: Record<string, number>[] = [{}];
  for (const p of params) corners = corners.flatMap((g) => [...new Set([p.min, p.value, p.max])].map((v) => ({ ...g, [p.name]: v })));
  return [...out, ...corners];
}

const at = (g: Record<string, number>) => Object.entries(g).map(([k, v]) => `${k}=${v}`).join(", ") || "the default";

function checkParams(params: readonly Param[], errs: string[]) {
  const names = new Set<string>();
  for (const p of params) {
    if (names.has(p.name)) errs.push(`param ${p.name} declared twice`);
    names.add(p.name);
    if (RESERVED_NAMES.includes(p.name)) errs.push(`param name ${p.name} is reserved`);
    if (!(p.min < p.max)) errs.push(`param ${p.name}: min must be below max`);
    else if (p.step > p.max - p.min) errs.push(`param ${p.name}: step bigger than the range`);
    if (p.value < p.min || p.value > p.max) errs.push(`param ${p.name}: value outside min to max`);
  }
}

function checkExpr(src: string | number, names: readonly string[], where: string, errs: string[]) {
  if (typeof src === "number") return;
  try {
    compileExpr(src, names);
  } catch (e) {
    if (!(e instanceof ExprError)) throw e;
    errs.push(`${where}: "${src}" ${e.message}`);
  }
}

// ---------------------------------------------------------------------------
// Each param changes something
// ---------------------------------------------------------------------------

/** A readout or text that only shows the slider's own value is not a change. */
const isEcho = (src: string | number | null | undefined, name: string) => typeof src === "string" && src.trim() === name;

/**
 * A param changes something when moving it through its values moves what is
 * drawn or read out, other than a bare echo of itself. A param named as the
 * contrast must change nothing.
 */
function checkParamsChange(params: readonly Param[], picture: (vars: Vars, echoOf: string) => number[], errs: string[]) {
  const d = paramDefaults(params);
  for (const p of params) {
    const base = picture(d, p.name);
    const changes = sliderValues(p).some((v) => !same(picture({ ...d, [p.name]: v }, p.name), base));
    if (p.contrast && changes) errs.push(`param ${p.name} ("${p.label}") is marked as the contrast but changes what is shown`);
    if (!p.contrast && !changes) errs.push(`param ${p.name} ("${p.label}") changes nothing; drop it, or name it as the contrast`);
  }
}

function same(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((v, i) => {
    const u = b[i]!;
    if (Number.isNaN(v) || Number.isNaN(u)) return Number.isNaN(v) && Number.isNaN(u);
    return v === u || Math.abs(v - u) <= 1e-9 * Math.max(1, Math.abs(v), Math.abs(u));
  });
}

// ---------------------------------------------------------------------------
// plot
// ---------------------------------------------------------------------------

const plotXs = (w: Plot) => Array.from({ length: PLOT_XS }, (_, i) => w.x.min + ((w.x.max - w.x.min) * i) / (PLOT_XS - 1));

function checkPlot(w: Plot): string[] {
  const errs: string[] = [];
  checkParams(w.params, errs);
  if (!(w.x.min < w.x.max)) errs.push("x axis: min must be below max");
  if (!(w.y.min < w.y.max)) errs.push("y axis: min must be below max");
  const names = w.params.map((p) => p.name);
  w.curves.forEach((c, i) => checkExpr(c.expr, [...names, "x"], `curve ${i + 1}`, errs));
  w.markers?.forEach((m, i) => {
    checkExpr(m.x, names, `marker ${i + 1} x`, errs);
    checkExpr(m.y, names, `marker ${i + 1} y`, errs);
  });
  w.readouts?.forEach((r, i) => checkExpr(r.expr, names, `readout ${i + 1}`, errs));
  if (errs.length) return errs;

  const xs = plotXs(w);
  const d = paramDefaults(w.params);
  const settings = sliderSettings(w.params);
  const padX = (w.x.max - w.x.min) * 0.02;
  const padY = (w.y.max - w.y.min) * 0.02;

  w.curves.forEach((c, i) => {
    const name = `curve ${i + 1} "${c.label}"`;
    const worst = settings.find((g) => xs.filter((x) => !Number.isFinite(evalExpr(c.expr, { ...g, x }))).length > xs.length * MAX_UNDEFINED);
    if (worst) errs.push(`${name} is undefined over more than ${MAX_UNDEFINED * 100}% of the chart at ${at(worst)}`);
    const inside = xs.filter((x) => {
      const y = evalExpr(c.expr, { ...d, x });
      return y >= w.y.min && y <= w.y.max;
    }).length;
    if (inside < 3) errs.push(`${name} is off the chart at the default setting`);
  });
  for (const g of settings) {
    w.markers?.forEach((m, i) => {
      if (!Number.isFinite(evalExpr(m.x, g)) || !Number.isFinite(evalExpr(m.y, g))) errs.push(`marker ${i + 1} "${m.label}" is not finite at ${at(g)}`);
    });
    w.readouts?.forEach((r, i) => {
      if (!Number.isFinite(evalExpr(r.expr, g))) errs.push(`readout ${i + 1} "${r.label}" is not finite at ${at(g)}`);
    });
  }
  w.markers?.forEach((m, i) => {
    const x = evalExpr(m.x, d);
    const y = evalExpr(m.y, d);
    if (x < w.x.min - padX || x > w.x.max + padX || y < w.y.min - padY || y > w.y.max + padY) errs.push(`marker ${i + 1} "${m.label}" is off the chart at the default setting`);
  });
  if (errs.length) return errs;

  checkParamsChange(
    w.params,
    (vars, echoOf) => [
      ...w.curves.flatMap((c) => xs.map((x) => evalExpr(c.expr, { ...vars, x }))),
      ...(w.markers ?? []).flatMap((m) => [evalExpr(m.x, vars), evalExpr(m.y, vars)]),
      ...(w.readouts ?? []).filter((r) => !isEcho(r.expr, echoOf)).map((r) => evalExpr(r.expr, vars)),
    ],
    errs,
  );
  return errs;
}

// ---------------------------------------------------------------------------
// stepper
// ---------------------------------------------------------------------------

function checkStepper(w: Stepper): string[] {
  const errs: string[] = [];
  const counts = new Set(w.states.map((s) => s.items.length));
  if (counts.size > 1) errs.push(`states have different item counts (${[...counts].join(", ")}): the same structure should step through`);
  if (w.layout === "grid" && !w.columns) errs.push("grid layout needs columns");
  w.states.forEach((s, i) => {
    if (!s.note.trim()) errs.push(`state ${i + 1} has no note`);
    if (!s.items.some((it) => it.mark !== "plain")) errs.push(`state ${i + 1} highlights nothing`);
  });
  for (let i = 1; i < w.states.length; i++) {
    if (JSON.stringify(w.states[i]) === JSON.stringify(w.states[i - 1])) errs.push(`state ${i + 1} repeats state ${i}`);
  }
  return errs;
}

// ---------------------------------------------------------------------------
// sortOrMatch
// ---------------------------------------------------------------------------

const looksSame = (xs: readonly string[]) => new Set(xs.map((s) => s.trim().toLowerCase().replace(/\s+/g, " "))).size !== xs.length;

function checkSortOrMatch(w: SortOrMatch): string[] {
  const errs: string[] = [];
  if (w.mode === "order") {
    if (!w.order || w.order.length < 3) errs.push("order mode needs at least 3 items");
    else if (looksSame(w.order)) errs.push("order items must be unique (otherwise two answers look the same)");
  } else {
    if (!w.pairs || w.pairs.length < 2) errs.push("match mode needs at least 2 pairs");
    else {
      if (looksSame(w.pairs.map((p) => p.left))) errs.push("match lefts must be unique");
      if (looksSame(w.pairs.map((p) => p.right))) errs.push("match rights must be unique (otherwise the answer is ambiguous)");
    }
  }
  return errs;
}

// ---------------------------------------------------------------------------
// figure
// ---------------------------------------------------------------------------

function shapeExprs(s: Figure["shapes"][number]): (string | number)[] {
  switch (s.type) {
    case "line": return [s.x1, s.y1, s.x2, s.y2];
    case "polygon": return s.points.flat();
    case "circle": return [s.cx, s.cy, s.r];
    case "rect": return [s.x, s.y, s.width, s.height];
    case "arc": return [s.cx, s.cy, s.r, s.from, s.to];
    case "text": return [s.x, s.y, ...(s.value == null ? [] : [s.value])];
  }
}

function checkFigure(w: Figure): string[] {
  const errs: string[] = [];
  checkParams(w.params, errs);
  const names = w.params.map((p) => p.name);
  w.shapes.forEach((s, i) => shapeExprs(s).forEach((c) => checkExpr(c, names, `shape ${i + 1} (${s.type})`, errs)));
  w.readouts?.forEach((r, i) => checkExpr(r.expr, names, `readout ${i + 1}`, errs));
  if (errs.length) return errs;

  // The canvas clips, so a shape may run off at some setting, but it must be
  // wholly on the canvas at the default and never leave it entirely.
  const slackX = w.width * 0.01;
  const slackY = w.height * 0.01;
  const d = paramDefaults(w.params);
  w.shapes.forEach((s, i) => {
    const name = `shape ${i + 1} (${s.type})`;
    const pts = shapePoints(s, d);
    if (pts.flat().some((v) => !Number.isFinite(v))) return;
    if (pts.some(([x, y]) => x < -slackX || x > w.width + slackX || y < -slackY || y > w.height + slackY)) errs.push(`${name} runs off the canvas at the default setting`);
    if (!shapeHasSize(s, d)) errs.push(`${name} has no size at the default setting`);
  });
  for (const g of sliderSettings(w.params)) {
    w.shapes.forEach((s, i) => {
      const name = `shape ${i + 1} (${s.type})`;
      if (shapeNumbers(s, g).some((v) => !Number.isFinite(v))) return errs.push(`${name} not finite at ${at(g)}`);
      const pts = shapePoints(s, g);
      const xs = pts.map(([x]) => x);
      const ys = pts.map(([, y]) => y);
      if (Math.max(...xs) < 0 || Math.min(...xs) > w.width || Math.max(...ys) < 0 || Math.min(...ys) > w.height) errs.push(`${name} leaves the canvas at ${at(g)}`);
    });
    w.readouts?.forEach((r, i) => {
      if (!Number.isFinite(evalExpr(r.expr, g))) errs.push(`readout ${i + 1} "${r.label}" is not finite at ${at(g)}`);
    });
  }
  if (errs.length) return errs;

  checkParamsChange(
    w.params,
    (vars, echoOf) => [
      ...w.shapes.flatMap((s) => (s.type === "text" && isEcho(s.value, echoOf) ? shapeNumbers(s, vars).slice(0, 2) : shapeNumbers(s, vars))),
      ...(w.readouts ?? []).filter((r) => !isEcho(r.expr, echoOf)).map((r) => evalExpr(r.expr, vars)),
    ],
    errs,
  );
  return errs;
}

// ---------------------------------------------------------------------------
// Sample values for the teaching check
// ---------------------------------------------------------------------------

/** One expression in the spec, worked out at one setting. `null` when not finite. */
export type SampleValue = { of: string; expr: string; value: number | null };
/** A slider setting ("default", or "h at min" with the rest at their start) and its values. */
export type SampleSetting = { setting: string; params: Record<string, number>; values: SampleValue[] };

/** x positions a curve is worked out at, ends included. */
const SAMPLE_XS = 5;

const round = (v: number) => (Number.isFinite(v) ? Number(v.toPrecision(4)) : null);

/**
 * The checker's worked-out numbers: every expression in the spec at the
 * default setting and at each slider's min and max (the others at their
 * start). Curves are worked out across the x axis. Plain numbers are left out,
 * since the spec already shows them. A stepper or sortOrMatch has none.
 */
export function sampleValues(w: Interactive): SampleSetting[] {
  if (w.kind !== "plot" && w.kind !== "figure") return [];
  const d = paramDefaults(w.params);
  const settings: { setting: string; params: Record<string, number> }[] = [{ setting: "default", params: d }];
  for (const p of w.params) {
    if (p.min !== p.value) settings.push({ setting: `${p.name} at min`, params: { ...d, [p.name]: p.min } });
    if (p.max !== p.value) settings.push({ setting: `${p.name} at max`, params: { ...d, [p.name]: p.max } });
  }
  const exprs = w.kind === "plot" ? plotExprs(w) : figureExprs(w);
  return settings.map(({ setting, params }) => ({
    setting,
    params,
    values: exprs.map(({ of, expr, x }) => ({ of, expr, value: round(evalExpr(expr, x === undefined ? params : { ...params, x })) })),
  }));
}

type Labelled = { of: string; expr: string; x?: number };
const named = (of: string, src: string | number | null | undefined): Labelled[] => (typeof src === "string" ? [{ of, expr: src }] : []);

function plotExprs(w: Plot): Labelled[] {
  const xs = Array.from({ length: SAMPLE_XS }, (_, i) => Number((w.x.min + ((w.x.max - w.x.min) * i) / (SAMPLE_XS - 1)).toPrecision(12)));
  return [
    ...w.curves.flatMap((c, i) => xs.map((x) => ({ of: `curve ${i + 1} "${c.label}" at x=${x}`, expr: c.expr, x }))),
    ...(w.markers ?? []).flatMap((m) => [...named(`marker "${m.label}" x`, m.x), ...named(`marker "${m.label}" y`, m.y)]),
    ...(w.readouts ?? []).flatMap((r) => named(`readout "${r.label}"`, r.expr)),
  ];
}

function figureExprs(w: Figure): Labelled[] {
  return [
    ...w.shapes.flatMap((s, i) => {
      const name = `shape ${i + 1} (${s.type})`;
      switch (s.type) {
        case "polygon": return s.points.flatMap(([x, y], k) => [...named(`${name} point ${k + 1} x`, x), ...named(`${name} point ${k + 1} y`, y)]);
        case "line": return [...named(`${name} x1`, s.x1), ...named(`${name} y1`, s.y1), ...named(`${name} x2`, s.x2), ...named(`${name} y2`, s.y2)];
        case "circle": return [...named(`${name} cx`, s.cx), ...named(`${name} cy`, s.cy), ...named(`${name} r`, s.r)];
        case "rect": return [...named(`${name} x`, s.x), ...named(`${name} y`, s.y), ...named(`${name} width`, s.width), ...named(`${name} height`, s.height)];
        case "arc": return [...named(`${name} cx`, s.cx), ...named(`${name} cy`, s.cy), ...named(`${name} r`, s.r), ...named(`${name} from`, s.from), ...named(`${name} to`, s.to)];
        case "text": return [...named(`${name} x`, s.x), ...named(`${name} y`, s.y), ...named(`${name} value`, s.value)];
      }
    }),
    ...(w.readouts ?? []).flatMap((r) => named(`readout "${r.label}"`, r.expr)),
  ];
}
