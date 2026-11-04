/**
 * The articulation follow-up eval set (#258): hand-written cases for the
 * one-slot alternatives call (after "Not quite", or "keep the kind and
 * redraft Shown By") and for level re-inference on an own-words Shown By.
 * Never filled from real learners' words. Hand-written cases are never edited
 * to make a run pass; a new set gets a new file. #270's articulation eval can
 * fold these in.
 */
import type { BloomLevel } from "../schemas";
import type { AlternativesInput, ReinferInput } from "../articulation";

export type AlternativesCase = { id: string; call: "alternatives"; note: string; input: AlternativesInput; example: string[] };
export type LevelCase = { id: string; call: "level"; note: string; input: ReinferInput; accepted: BloomLevel[] };
export type FollowUpCase = AlternativesCase | LevelCase;

export const ARTICULATION_FOLLOWUP_CASES: FollowUpCase[] = [
  // Shown By reopened after Not quite: the capability and kind are kept.
  {
    id: "sb-react-work",
    call: "alternatives",
    note: "Shown By reopened, broad purpose, explain kind",
    input: { slot: "shownBy", words: "learn React", capability: "Explain when and why a React component re-renders", shownBy: null, purpose: { option: "for-work" }, kind: "understand", current: "explaining to a teammate when a component re-renders" },
    example: ["walking a new hire through why their list re-renders", "sketching the render cycle for my team on a whiteboard"],
  },
  {
    id: "sb-sourdough-none",
    call: "alternatives",
    note: "Shown By reopened, no purpose given (none may be invented)",
    input: { slot: "shownBy", words: "bake sourdough", capability: "Bake a sourdough loaf with an open crumb from my own starter", shownBy: null, purpose: null, kind: "apply", current: "baking a loaf my family actually wants to eat" },
    example: ["baking a loaf from my starter without a recipe open", "turning out a loaf with an open crumb on a weekday"],
  },
  {
    id: "sb-stats-teach",
    call: "alternatives",
    note: "Shown By reopened, To teach someone",
    input: { slot: "shownBy", words: "p-values", capability: "Explain what a p-value does and doesn't tell you", shownBy: null, purpose: { option: "to-teach" }, kind: "understand", current: "explaining p-values to my study group" },
    example: ["answering a classmate's 'so is it true?' about a p-value", "showing a friend why p = 0.04 isn't a 96% chance"],
  },
  {
    id: "sb-guitar-own-purpose",
    call: "alternatives",
    note: "Shown By reopened, own-words purpose",
    input: { slot: "shownBy", words: "play barre chords", capability: "Play a song with barre chords without the strings buzzing", shownBy: null, purpose: { words: "I'm joining a band with friends" }, kind: "apply", current: "playing a full song at practice without stopping" },
    example: ["playing through our set's chord changes cleanly", "switching between F and B-flat barre chords in time"],
  },
  {
    id: "sb-tension-keep-create",
    call: "alternatives",
    note: "Keep the kind: Shown By redrafted within Build with it after own words read as Explain it",
    input: { slot: "shownBy", words: "use SQL", capability: "Build a small reporting query set for my team's sales data", shownBy: null, purpose: { option: "for-work" }, kind: "create", current: "explain joins to a friend" },
    example: ["building a weekly sales report my manager can rerun", "putting together a dashboard query that answers our top questions"],
  },
  {
    id: "sb-chess-evaluate",
    call: "alternatives",
    note: "Shown By reopened, weigh-it-up kind",
    input: { slot: "shownBy", words: "get better at chess openings", capability: "Choose between two openings for a game against a stronger player", shownBy: null, purpose: { option: "curiosity" }, kind: "evaluate", current: "picking an opening and saying why before a club game" },
    example: ["comparing the London and the Italian for my next club game", "talking through which opening suits a sharp opponent"],
  },
  // Capability reopened after Not quite: the Shown By and kind are kept.
  {
    id: "cap-react",
    call: "alternatives",
    note: "Capability reopened: rewordings that fit the kept Shown By",
    input: { slot: "capability", words: "learn React", capability: "Explain when and why a React component re-renders", shownBy: "walking a teammate through why their list re-renders", purpose: { option: "for-work" }, kind: "understand", current: "Explain when and why a React component re-renders" },
    example: ["Walk a teammate through what makes a React list re-render", "Explain what triggers a React component to re-render"],
  },
  {
    id: "cap-vague-learn",
    call: "alternatives",
    note: "Capability reopened from vague learner words (\"understand\")",
    input: { slot: "capability", words: "understand photosynthesis", capability: "Explain how a leaf turns light into sugar", shownBy: "drawing the process for my niece and talking it through", purpose: { option: "to-teach" }, kind: "understand", current: "Explain how a leaf turns light into sugar" },
    example: ["Explain to a child how a plant makes food from light", "Talk through how photosynthesis turns light into sugar"],
  },
  {
    id: "cap-budget",
    call: "alternatives",
    note: "Capability reopened, apply kind, no purpose",
    input: { slot: "capability", words: "make a budget", capability: "Make a monthly budget from my bank statements", shownBy: "setting up next month's budget from last month's spending", purpose: null, kind: "apply", current: "Make a monthly budget from my bank statements" },
    example: ["Set up a monthly budget from my own spending", "Plan next month's spending from my bank statements"],
  },
  {
    id: "cap-debug-python",
    call: "alternatives",
    note: "Capability reopened, take-it-apart kind",
    input: { slot: "capability", words: "debug Python", capability: "Find why a Python script fails from its traceback", shownBy: "tracking down the bug in a script a friend sends me", purpose: { option: "a-project" }, kind: "analyze", current: "Find why a Python script fails from its traceback" },
    example: ["Trace a failing Python script back to its bug", "Work out from a traceback where a Python script breaks"],
  },
  // Level re-inference on an own-words Shown By.
  {
    id: "lv-explain-friend",
    call: "level",
    note: "The spec's tension example: own words read as Explain it",
    input: { words: "use SQL", capability: "Build a small reporting query set for my team's sales data", shownBy: "explain it to a friend", purpose: { option: "for-work" } },
    accepted: ["understand"],
  },
  {
    id: "lv-fix-bug",
    call: "level",
    note: "Doing a known task: Use it",
    input: { words: "learn React", capability: "Explain when and why a React component re-renders", shownBy: "fixing the re-render bug in our checkout page", purpose: { option: "for-work" } },
    accepted: ["apply", "analyze"],
  },
  {
    id: "lv-ship-app",
    call: "level",
    note: "Making something new: Build with it",
    input: { words: "learn Swift", capability: "Build a small iPhone app", shownBy: "putting my own habit-tracker app on my phone", purpose: { option: "a-project" } },
    accepted: ["create"],
  },
  {
    id: "lv-compare",
    call: "level",
    note: "Judging options: Weigh it up",
    input: { words: "pick a database", capability: "Choose a database for a side project", shownBy: "deciding between Postgres and SQLite for my app and saying why", purpose: null },
    accepted: ["evaluate"],
  },
  {
    id: "lv-recall-terms",
    call: "level",
    note: "Recalling: Recall it",
    input: { words: "learn the bones of the hand", capability: "Name the bones of the hand", shownBy: "naming every bone on a blank diagram from memory", purpose: { option: "curiosity" } },
    accepted: ["remember"],
  },
  {
    id: "lv-why-fails",
    call: "level",
    note: "Breaking it down: Take it apart",
    input: { words: "understand why my sourdough is flat", capability: "Work out why a sourdough loaf comes out flat", shownBy: "looking at a flat loaf and telling which step went wrong", purpose: null },
    accepted: ["analyze"],
  },
];
