/**
 * What Broadly says while a model call runs, per kind of wait. One place, so
 * the voice stays one voice. Each set rotates; the long line is for a wait
 * past LONG_WAIT_MS.
 */
export type WaitContext = "start" | "edge" | "route" | "teaching" | "reteach" | "judging" | "reread" | "goal" | "moment" | "problem" | "straight";

export const WAITING_LINES: Record<WaitContext, readonly string[]> = {
  start: ["Clearing a space to untangle this…", "Pulling the loose threads together…", "Finding the end of the string…"],
  edge: ["Working out where your edge might be…", "Picking questions that tell me the most…", "Lining up the parts of your goal…"],
  route: ["Sketching the shortest way to your goal…", "Checking which stops you can skip…", "Putting the stops in a sensible order…"],
  teaching: ["Working out how to teach this…", "Hunting for an example that clicks…", "Choosing the question to check it with…"],
  reteach: ["Finding another way in…", "Trying it from a different side…", "Starting from what you said…"],
  judging: ["Reading your answer…", "Following your reasoning…", "Looking for what you've got hold of…"],
  reread: ["Reading it again, fresh…", "Taking a second, slower look…", "Weighing it up properly…"],
  goal: ["Following your explanation link by link…", "Checking every piece made it in…", "Seeing how it all hangs together…"],
  moment: ["Gathering what this showed…", "Finding where to lean in next…", "Noting what held up…"],
  problem: ["Setting a problem that fits…", "Dressing the idea up in a new scene…", "Checking the problem has a fair answer…"],
  straight: ["Picking problems to start you on…", "Lining up a few ideas to try…", "Setting the first problem…"],
};

export const LONG_WAIT_LINE = "Still on it. This one's taking a little longer, and nothing you've done is lost.";

/** How often the line changes. */
export const ROTATE_MS = 2800;
/** After this, the reassuring line shows too. */
export const LONG_WAIT_MS = 8000;

/** The line for a wait that has run `elapsedMs`, and whether it has run long. */
export function waitingLine(context: WaitContext, elapsedMs: number): { line: string; long: boolean } {
  const lines = WAITING_LINES[context];
  return { line: lines[Math.floor(elapsedMs / ROTATE_MS) % lines.length]!, long: elapsedMs >= LONG_WAIT_MS };
}
