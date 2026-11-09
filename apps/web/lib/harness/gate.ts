/**
 * The gate's automatic checks (spec #229, decisions #220 and #228): option
 * faults, untaught terms, wording against its floors and the baseline, spend
 * per session against the baseline, and wrong idea caught. The rubric counts
 * are still compared by hand (docs/evals/README.md). Pure.
 */

/** A run's totals, embedded in its report so a later run can compare against it. */
export type GateTotals = {
  sessions: number;
  /** The tutor's spend over the whole run (Broadly's calls, not the harness's). */
  tutorCostUsd: number;
  /** Of that, what the grounded searches cost. Absent on runs from before Grounding (#280). */
  searchCostUsd?: number;
  wording: {
    /** Items the script measured, and those it flagged. */
    items: number;
    flagged: number;
    /** Items the judge read, and those failing any of its questions 1-4. */
    judged: number;
    judgeFailing: number;
    /** Checks and options (contrast ones too) using a term the teaching hadn't taught. */
    untaught: number;
  };
  /** Shown option sets failing the code check, checks that fell back to free text, and sets graded as other than exactly one right. */
  optionFaults: number;
  /** Wrong options the judge read as standing for no real wrong idea. Reported, and failing only on a rise against the baseline. */
  fillerOptions?: number;
  /** Checks offering the persona's own wrong idea, and those where the persona picked it. */
  wrongIdea: { offered: number; caught: number };
  /** Core stops left with no Fact when the code rule dropped unsourced ones, over every plan (#307). Absent on runs from before it was counted. */
  coreStopsEmptied?: number;
};

export type GateCheck = { name: string; status: "pass" | "fail" | "report"; detail: string };

/** Over this share of items flagged (or failing the judge) fails a run. On since calibration (#239). */
export const WORDING_FLOOR = 0.1;
/**
 * Wording no-regress compares shares, not counts, within a band: the same prompt
 * gave 22% and 32% script-flagged items over two 8-session runs on 2026-10-30, so
 * a smaller rise is noise. It stays beside the floors (#239) to catch a rise under them.
 */
export const FLAGGED_BAND = 0.1;
export const JUDGE_BAND = 0.02;
/** A rise in spend per session over this share of the baseline fails a run. */
export const SPEND_RISE = 0.2;

const pct = (n: number, of: number) => (of ? Math.round((100 * n) / of) : 0);
const usd = (n: number) => `$${n.toFixed(3)}`;

export function gateChecks(run: GateTotals, baseline: Partial<GateTotals> | null): GateCheck[] {
  const w = run.wording;
  const checks: GateCheck[] = [
    { name: "Option faults", status: run.optionFaults ? "fail" : "pass", detail: `${run.optionFaults} (any fails)` },
    { name: "Untaught terms", status: w.untaught ? "fail" : "pass", detail: `${w.untaught} checks or options (any fails)` },
  ];
  const filler = run.fillerOptions ?? 0;
  const fillerBefore = baseline?.fillerOptions;
  checks.push(
    fillerBefore === undefined
      ? { name: "Filler options", status: "report", detail: `${filler} wrong options read as standing for no real wrong idea; no count in the baseline` }
      : { name: "Filler options", status: filler > fillerBefore ? "fail" : "pass", detail: `${filler} (baseline ${fillerBefore}; a rise fails)` },
  );
  const floor = (name: string, n: number, of: number) => {
    const over = of > 0 && n / of > WORDING_FLOOR;
    checks.push({ name, status: over ? "fail" : "pass", detail: `${n} of ${of} (${pct(n, of)}%)${over ? `, over the ${WORDING_FLOOR * 100}% floor` : ""}` });
  };
  floor("Script-flagged items", w.flagged, w.items);
  floor("Judge-failing items", w.judgeFailing, w.judged);

  const bw = baseline?.wording;
  if (bw) {
    const share = (n: number, of: number) => (of ? n / of : 0);
    // In tenths of a point, so a rise of exactly the band isn't tipped over by float error.
    const over = (n: number, of: number, n0: number, of0: number, band: number) => Math.round((share(n, of) - share(n0, of0)) * 1000) > Math.round(band * 1000);
    const rose = over(w.flagged, w.items, bw.flagged, bw.items, FLAGGED_BAND) || over(w.judgeFailing, w.judged, bw.judgeFailing, bw.judged, JUDGE_BAND);
    checks.push({
      name: "Wording no-regress",
      status: rose ? "fail" : "pass",
      detail: `flagged ${pct(w.flagged, w.items)}% (baseline ${pct(bw.flagged, bw.items)}%, +${FLAGGED_BAND * 100} points fails), judge-failing ${pct(w.judgeFailing, w.judged)}% (baseline ${pct(bw.judgeFailing, bw.judged)}%, +${JUDGE_BAND * 100} points fails)`,
    });
  } else checks.push({ name: "Wording no-regress", status: "report", detail: "no wording counts in the baseline: this run records them" });

  // The grounded searches were priced in on purpose (#280): spend compares without them, and they're named beside it.
  const spendOf = (t: Partial<GateTotals>) => (t.tutorCostUsd ?? 0) - (t.searchCostUsd ?? 0);
  const per = spendOf(run) / Math.max(1, run.sessions);
  const search = (run.searchCostUsd ?? 0) / Math.max(1, run.sessions);
  const searchNote = search ? `, without ${usd(search)} a session on grounded searches` : "";
  if (baseline?.sessions && baseline.tutorCostUsd !== undefined) {
    const before = spendOf(baseline) / baseline.sessions;
    const rise = before ? per / before - 1 : 0;
    checks.push({
      name: "Spend per session",
      status: rise > SPEND_RISE ? "fail" : "pass",
      detail: `${usd(per)} against ${usd(before)} (${rise >= 0 ? "+" : ""}${Math.round(rise * 100)}%; over +${SPEND_RISE * 100}% fails)${searchNote}`,
    });
  } else checks.push({ name: "Spend per session", status: "report", detail: `${usd(per)}${searchNote}; no baseline to compare` });

  // Owner's call (#307): a Route missing a stop the goal needs can't land it, so any one fails, whatever the baseline.
  if (run.coreStopsEmptied !== undefined)
    checks.push({ name: "Core stops emptied", status: run.coreStopsEmptied ? "fail" : "pass", detail: `${run.coreStopsEmptied} core stops left with no Fact by unsourced drops (any fails)` });
  const wi = run.wrongIdea;
  checks.push({ name: "Wrong idea caught", status: "report", detail: `${wi.caught} of ${wi.offered} checks offering the persona's wrong idea (${pct(wi.caught, wi.offered)}%); a floor after this baseline` });
  return checks;
}

const TOTALS = /<!-- gate-totals: (\{.*\}) -->/;
const ALL_ROW = /^\| \*\*All \((\d+)\)\*\* \|(?:[^|]*\|){4}\s*\$([\d.]+)\s*\|/m;

/** The totals a report embeds; from an older report, the session count and tutor cost of its totals row. */
export function baselineTotals(markdown: string): Partial<GateTotals> | null {
  const embedded = markdown.match(TOTALS);
  if (embedded) return JSON.parse(embedded[1]!) as GateTotals;
  const row = markdown.match(ALL_ROW);
  return row ? { sessions: Number(row[1]), tutorCostUsd: Number(row[2]) } : null;
}

/** The comment a report carries its totals in. */
export const totalsComment = (t: GateTotals) => `<!-- gate-totals: ${JSON.stringify(t)} -->`;
