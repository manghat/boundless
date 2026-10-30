/**
 * PROTOTYPE (#224, throwaway). Prototype A: a typed widget kit.
 * The `interactive` discriminated union, the teaching-with-interactive output,
 * and deterministic checks run before anything is shown.
 */
import { z } from "zod";
import { ev, parse } from "./expr";

const tone = z.enum(["living", "ember", "dusk", "clay", "ink"]);
const num = z.union([z.number(), z.string()]); // a number or an expression in the params

const param = z.object({
  // Round 1 used /^[a-z].../ here: my bug, the prompt allowed any identifier (models write L, T).
  name: z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/),
  label: z.string(),
  min: z.number(),
  max: z.number(),
  step: z.number().positive(),
  value: z.number(),
  unit: z.string().nullish(),
});
const readout = z.object({ label: z.string(), expr: z.string(), unit: z.string().nullish(), digits: z.number().int().min(0).max(6).nullish() });

export const plotWidget = z.object({
  kind: z.literal("plot"),
  title: z.string(),
  caption: z.string(),
  x: z.object({ label: z.string(), min: z.number(), max: z.number() }),
  y: z.object({ label: z.string(), min: z.number(), max: z.number() }),
  params: z.array(param).max(4),
  curves: z.array(z.object({ expr: z.string(), label: z.string(), tone, dashed: z.boolean().nullish() })).min(1).max(4),
  markers: z.array(z.object({ x: num, y: num, label: z.string(), tone })).max(4).nullish(),
  readouts: z.array(readout).max(4).nullish(),
});

export const stepperWidget = z.object({
  kind: z.literal("stepper"),
  title: z.string(),
  caption: z.string(),
  layout: z.enum(["row", "grid"]),
  columns: z.number().int().min(1).max(8).nullish(),
  states: z
    .array(
      z.object({
        note: z.string(),
        items: z.array(z.object({ label: z.string(), sub: z.string().nullish(), mark: z.enum(["focus", "done", "out", "plain"]) })).min(1).max(24),
      }),
    )
    .min(2)
    .max(10),
});

export const sortOrMatchWidget = z.object({
  kind: z.literal("sortOrMatch"),
  title: z.string(),
  prompt: z.string(),
  mode: z.enum(["order", "match"]),
  order: z.array(z.string()).nullish().describe("mode order: the items in their correct order"),
  pairs: z.array(z.object({ left: z.string(), right: z.string() })).nullish().describe("mode match: each left with its right"),
  explain: z.string(),
});

const shape = z.discriminatedUnion("type", [
  z.object({ type: z.literal("line"), x1: num, y1: num, x2: num, y2: num, tone, dashed: z.boolean().nullish(), arrow: z.boolean().nullish() }),
  z.object({ type: z.literal("polygon"), points: z.array(z.tuple([num, num])).min(3).max(12), tone, fill: z.boolean().nullish() }),
  z.object({ type: z.literal("circle"), cx: num, cy: num, r: num, tone, fill: z.boolean().nullish() }),
  z.object({ type: z.literal("text"), x: num, y: num, text: z.string(), tone }),
]);

export const figureWidget = z.object({
  kind: z.literal("figure"),
  title: z.string(),
  caption: z.string(),
  width: z.number().positive(),
  height: z.number().positive(),
  params: z.array(param).max(3),
  shapes: z.array(shape).min(1).max(40),
  readouts: z.array(readout).max(4).nullish(),
});

export const interactive = z.discriminatedUnion("kind", [plotWidget, stepperWidget, sortOrMatchWidget, figureWidget]);
export type Interactive = z.infer<typeof interactive>;
export type Plot = z.infer<typeof plotWidget>;
export type Stepper = z.infer<typeof stepperWidget>;
export type SortOrMatch = z.infer<typeof sortOrMatchWidget>;
export type Figure = z.infer<typeof figureWidget>;
export type Param = z.infer<typeof param>;

/** The teaching schema from lib/learning/schemas.ts, plus the new field. */
export const teachingWithInteractive = z.object({
  resolution: z.string(),
  fact: z.string(),
  because: z.string(),
  steps: z.array(z.object({ head: z.string(), body: z.string() })).max(4),
  check: z.object({ question: z.string(), vocab: z.array(z.string()) }),
  interactive: interactive.nullable(),
  noInteractiveReason: z.string().nullable(),
});
export type TeachingWithInteractive = z.infer<typeof teachingWithInteractive>;

// ---------- deterministic checks ----------

/** Param settings to probe: every combination of min, value, max (capped). */
function paramGrid(params: Param[]): Record<string, number>[] {
  let grid: Record<string, number>[] = [{}];
  for (const p of params) {
    const vals = [...new Set([p.min, p.value, p.max])];
    grid = grid.flatMap((g) => vals.map((v) => ({ ...g, [p.name]: v })));
  }
  return grid.slice(0, 81);
}
const defaults = (params: Param[]) => Object.fromEntries(params.map((p) => [p.name, p.value]));

function checkParams(params: Param[], errs: string[]) {
  const names = new Set<string>();
  for (const p of params) {
    if (names.has(p.name)) errs.push(`param ${p.name} declared twice`);
    names.add(p.name);
    if (["x", "pi", "e"].includes(p.name)) errs.push(`param name ${p.name} is reserved`);
    if (!(p.min < p.max)) errs.push(`param ${p.name}: min must be < max`);
    if (p.value < p.min || p.value > p.max) errs.push(`param ${p.name}: value outside [min,max]`);
    if (p.step > p.max - p.min) errs.push(`param ${p.name}: step bigger than the range`);
  }
}

function checkExpr(src: string | number, names: string[], where: string, errs: string[]) {
  if (typeof src === "number") return;
  try {
    parse(src, names);
  } catch (e) {
    errs.push(`${where}: "${src}" ${(e as Error).message}`);
  }
}

function checkPlot(w: Plot): string[] {
  const errs: string[] = [];
  checkParams(w.params, errs);
  if (!(w.x.min < w.x.max)) errs.push("x axis: min must be < max");
  if (!(w.y.min < w.y.max)) errs.push("y axis: min must be < max");
  const pn = w.params.map((p) => p.name);
  w.curves.forEach((c, i) => checkExpr(c.expr, [...pn, "x"], `curve ${i}`, errs));
  w.markers?.forEach((m, i) => (checkExpr(m.x, pn, `marker ${i} x`, errs), checkExpr(m.y, pn, `marker ${i} y`, errs)));
  w.readouts?.forEach((r, i) => checkExpr(r.expr, pn, `readout ${i}`, errs));
  if (errs.length) return errs;

  // Every curve is finite over most of the domain at every param setting,
  // and visible (some point inside the y range) at the default setting.
  const grid = paramGrid(w.params);
  const xs = Array.from({ length: 41 }, (_, i) => w.x.min + ((w.x.max - w.x.min) * i) / 40);
  w.curves.forEach((c, i) => {
    let bad = 0;
    for (const g of grid) for (const x of xs) if (!Number.isFinite(ev(c.expr, { ...g, x }))) bad++;
    if (bad > grid.length * xs.length * 0.2) errs.push(`curve ${i} "${c.label}" is undefined over >20% of samples`);
    const d = defaults(w.params);
    const inside = xs.filter((x) => {
      const y = ev(c.expr, { ...d, x });
      return y >= w.y.min && y <= w.y.max;
    }).length;
    if (inside < 3) errs.push(`curve ${i} "${c.label}" is off the chart at the default setting`);
  });
  for (const g of grid) {
    w.markers?.forEach((m, i) => {
      const x = ev(m.x, g), y = ev(m.y, g);
      if (!Number.isFinite(x) || !Number.isFinite(y)) errs.push(`marker ${i} not finite at ${JSON.stringify(g)}`);
    });
    w.readouts?.forEach((r, i) => {
      if (!Number.isFinite(ev(r.expr, g))) errs.push(`readout ${i} "${r.label}" not finite at ${JSON.stringify(g)}`);
    });
  }
  const d = defaults(w.params);
  w.markers?.forEach((m, i) => {
    const x = ev(m.x, d), y = ev(m.y, d);
    const padX = (w.x.max - w.x.min) * 0.02, padY = (w.y.max - w.y.min) * 0.02;
    if (x < w.x.min - padX || x > w.x.max + padX || y < w.y.min - padY || y > w.y.max + padY) errs.push(`marker ${i} "${m.label}" is off the chart at the default setting`);
  });
  return [...new Set(errs)].slice(0, 8);
}

function checkStepper(w: Stepper): string[] {
  const errs: string[] = [];
  const counts = new Set(w.states.map((s) => s.items.length));
  if (counts.size > 1) errs.push(`states have different item counts (${[...counts].join(", ")}): the same structure should step through`);
  if (w.layout === "grid" && !w.columns) errs.push("grid layout needs columns");
  w.states.forEach((s, i) => {
    if (!s.note.trim()) errs.push(`state ${i} has no note`);
    if (!s.items.some((it) => it.mark !== "plain")) errs.push(`state ${i} highlights nothing`);
  });
  for (let i = 1; i < w.states.length; i++) {
    if (JSON.stringify(w.states[i]) === JSON.stringify(w.states[i - 1])) errs.push(`state ${i} repeats state ${i - 1}`);
  }
  return errs;
}

function checkSortOrMatch(w: SortOrMatch): string[] {
  const errs: string[] = [];
  if (w.mode === "order") {
    if (!w.order || w.order.length < 3) errs.push("order mode needs at least 3 items");
    else if (new Set(w.order).size !== w.order.length) errs.push("order items must be unique (otherwise two answers look the same)");
  } else {
    if (!w.pairs || w.pairs.length < 2) errs.push("match mode needs at least 2 pairs");
    else {
      if (new Set(w.pairs.map((p) => p.left)).size !== w.pairs.length) errs.push("match lefts must be unique");
      if (new Set(w.pairs.map((p) => p.right)).size !== w.pairs.length) errs.push("match rights must be unique (otherwise the answer is ambiguous)");
    }
  }
  return errs;
}

function checkFigure(w: Figure): string[] {
  const errs: string[] = [];
  checkParams(w.params, errs);
  const pn = w.params.map((p) => p.name);
  const coords = (s: Figure["shapes"][number]): (string | number)[] =>
    s.type === "line" ? [s.x1, s.y1, s.x2, s.y2] : s.type === "polygon" ? s.points.flat() : s.type === "circle" ? [s.cx, s.cy, s.r] : [s.x, s.y];
  w.shapes.forEach((s, i) => coords(s).forEach((c) => checkExpr(c, pn, `shape ${i}`, errs)));
  w.readouts?.forEach((r, i) => checkExpr(r.expr, pn, `readout ${i}`, errs));
  if (errs.length) return [...new Set(errs)];
  // Every coordinate finite and inside the canvas (10% slack) at every param setting.
  for (const g of paramGrid(w.params)) {
    w.shapes.forEach((s, i) => {
      const vals = coords(s).map((c) => ev(c, g));
      if (vals.some((v) => !Number.isFinite(v))) return errs.push(`shape ${i} (${s.type}) not finite at ${JSON.stringify(g)}`);
      const pts = s.type === "circle" ? [[vals[0]!, vals[1]!]] : vals.reduce<number[][]>((a, v, k) => (k % 2 ? (a[a.length - 1]!.push(v), a) : [...a, [v]]), []);
      const sx = w.width * 0.1, sy = w.height * 0.1;
      if (pts.some(([x, y]) => x! < -sx || x! > w.width + sx || y! < -sy || y! > w.height + sy)) errs.push(`shape ${i} (${s.type}) leaves the canvas at ${JSON.stringify(g)}`);
    });
    w.readouts?.forEach((r, i) => {
      if (!Number.isFinite(ev(r.expr, g))) errs.push(`readout ${i} not finite at ${JSON.stringify(g)}`);
    });
  }
  return [...new Set(errs)].slice(0, 8);
}

export function checkInteractive(w: Interactive): string[] {
  switch (w.kind) {
    case "plot": return checkPlot(w);
    case "stepper": return checkStepper(w);
    case "sortOrMatch": return checkSortOrMatch(w);
    case "figure": return checkFigure(w);
  }
}

/** zod, then the deterministic checks. */
export function validate(raw: unknown): { ok: boolean; errors: string[]; value?: TeachingWithInteractive } {
  const r = teachingWithInteractive.safeParse(raw);
  if (!r.success) return { ok: false, errors: r.error.issues.slice(0, 6).map((i) => `zod ${i.path.join(".")}: ${i.message}`) };
  const t = r.data;
  if (!t.interactive) {
    return t.noInteractiveReason?.trim() ? { ok: true, errors: [], value: t } : { ok: false, errors: ["interactive is null with no reason"], value: t };
  }
  const errors = checkInteractive(t.interactive);
  return { ok: errors.length === 0, errors, value: t };
}
