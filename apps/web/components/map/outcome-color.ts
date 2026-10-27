/**
 * Each outcome keeps one colour wherever it shows up across the one Learning
 * Map: a neighbour's glow at a region's edge, its chip, the whole map.
 * Picked from the outcome's id, so every view agrees without a stored choice.
 */
const PALETTE = ["var(--color-dusk)", "var(--color-ember)", "var(--color-living)", "var(--color-ember-deep)", "var(--color-clay)"] as const;

export function outcomeColor(outcomeId: string): string {
  let h = 0;
  for (let i = 0; i < outcomeId.length; i++) h = (h * 31 + outcomeId.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length]!;
}

/**
 * Where a neighbour chip leads: the whole map, opened on that outcome.
 * Until the whole-map view lands (#186) it opens that outcome's own workspace.
 */
export function wholeMapHref(outcomeId: string): string {
  return `/o/${encodeURIComponent(outcomeId)}`;
}
