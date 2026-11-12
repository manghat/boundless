/**
 * The Nutshell judge's eval set (#282): hand-labelled sentences, each read
 * against a concept's met Facts. `expected` is the call and `wrong` the slugs
 * of the Facts it gets wrong. Labels were written before any model run. Hand
 * labels are never edited to make a run pass; a new set gets a new file.
 */
import type { Judgement } from "../schemas";

export type NutshellCaseKind = "lands" | "too-thin" | "one-wrong" | "main-claim-wrong" | "list" | "off-topic";

type Facts = { concept: string; facts: { slug: string; statement: string }[] };

export type NutshellReadCase = Facts & { id: string; kind: NutshellCaseKind; sentence: string; expected: Judgement["verdict"]; wrong: string[] };

const ATTENTION: Facts = {
  concept: "Attention",
  facts: [
    { slug: "query-key", statement: "A word's attention score for another word comes from comparing its query with the other word's key." },
    { slug: "softmax", statement: "Softmax turns the scores into positive weights that add up to one." },
    { slug: "weighted-sum", statement: "A word's new representation is the weighted sum of the other words' values." },
  ],
};

const SEASONS: Facts = {
  concept: "The seasons",
  facts: [
    { slug: "tilt", statement: "Earth's axis is tilted about 23 degrees to its orbit." },
    { slug: "direct", statement: "The hemisphere tilted toward the Sun gets more direct sunlight and longer days." },
    { slug: "opposite", statement: "The two hemispheres have opposite seasons at any one time." },
    { slug: "distance", statement: "Seasons are not caused by how far Earth is from the Sun." },
  ],
};

const COMPOUND: Facts = {
  concept: "Compound interest",
  facts: [
    { slug: "on-interest", statement: "Compound interest earns interest on past interest as well as on the original sum." },
    { slug: "accelerates", statement: "A balance growing by compound interest grows faster the longer it runs." },
    { slug: "frequency", statement: "Compounding more often gives a slightly higher return at the same rate." },
  ],
};

const BINARY_SEARCH: Facts = {
  concept: "Binary search",
  facts: [
    { slug: "sorted", statement: "Binary search only works on a sorted list." },
    { slug: "halves", statement: "Each comparison rules out half of what's left." },
    { slug: "log-steps", statement: "Its number of steps grows with the logarithm of the list's length." },
  ],
};

const VACCINES: Facts = {
  concept: "Vaccines",
  facts: [
    { slug: "harmless-piece", statement: "A vaccine shows the immune system a harmless piece or copy of a germ." },
    { slug: "memory", statement: "The immune system makes memory cells after meeting the vaccine." },
    { slug: "faster", statement: "Memory cells let the body respond faster if the real germ arrives." },
  ],
};

export const NUTSHELL_READ_CASES: NutshellReadCase[] = [
  // Attention
  { id: "attention-lands", kind: "lands", ...ATTENTION, sentence: "Each word scores the others by matching its query to their keys, then takes a blend of their values weighted by those scores.", expected: "it", wrong: [] },
  { id: "attention-lands-plain", kind: "lands", ...ATTENTION, sentence: "A word looks around at the other words, decides how much each one matters to it, and mixes them into its own meaning in those proportions.", expected: "it", wrong: [] },
  { id: "attention-thin", kind: "too-thin", ...ATTENTION, sentence: "Attention is about words paying attention to each other.", expected: "partly", wrong: [] },
  { id: "attention-one-wrong", kind: "one-wrong", ...ATTENTION, sentence: "Each word matches its query against the others' keys, softmax turns the scores into weights of any size with no limit on their total, and those weights blend the values.", expected: "partly", wrong: ["softmax"] },
  { id: "attention-off-topic", kind: "off-topic", ...ATTENTION, sentence: "Attention is how long a student can focus before they get tired in a lecture.", expected: "notquite", wrong: [] },
  { id: "attention-list", kind: "list", ...ATTENTION, sentence: "Queries, keys, values, softmax, weighted sum.", expected: "partly", wrong: [] },
  // The seasons
  { id: "seasons-lands", kind: "lands", ...SEASONS, sentence: "Seasons happen because Earth leans, so each half gets more direct sun for part of the year and less for the rest.", expected: "it", wrong: [] },
  { id: "seasons-main-wrong", kind: "main-claim-wrong", ...SEASONS, sentence: "Summer comes when Earth's orbit brings it closer to the Sun, and winter when it swings further away.", expected: "notquite", wrong: ["distance"] },
  { id: "seasons-thin", kind: "too-thin", ...SEASONS, sentence: "Seasons are the four parts of the year, each with different weather.", expected: "partly", wrong: [] },
  { id: "seasons-one-wrong", kind: "one-wrong", ...SEASONS, sentence: "Earth's tilt gives each hemisphere more direct sun for part of the year, and both hemispheres have summer at the same time.", expected: "partly", wrong: ["opposite"] },
  { id: "seasons-list", kind: "list", ...SEASONS, sentence: "Tilt, direct sunlight, longer days, opposite hemispheres.", expected: "partly", wrong: [] },
  // Compound interest
  { id: "compound-lands", kind: "lands", ...COMPOUND, sentence: "Your interest starts earning interest too, so the money snowballs the longer you leave it.", expected: "it", wrong: [] },
  { id: "compound-thin", kind: "too-thin", ...COMPOUND, sentence: "It's when a bank pays you interest on your savings.", expected: "partly", wrong: [] },
  { id: "compound-main-wrong", kind: "main-claim-wrong", ...COMPOUND, sentence: "You earn the same fixed amount on your original deposit every year, so it adds up at a steady pace.", expected: "notquite", wrong: ["on-interest", "accelerates"] },
  { id: "compound-off-topic", kind: "off-topic", ...COMPOUND, sentence: "Inflation means prices go up, so your money buys less over time.", expected: "notquite", wrong: [] },
  // Binary search
  { id: "binary-lands-long", kind: "lands", ...BINARY_SEARCH, sentence: "Binary search works on a sorted list by checking the middle item, throwing away the half that can't hold what you want, and repeating on what's left, again and again, so that even a list of a million items only takes about twenty checks in the end.", expected: "it", wrong: [] },
  { id: "binary-one-wrong", kind: "one-wrong", ...BINARY_SEARCH, sentence: "Check the middle of any list, sorted or not, and throw away the half that can't hold your target.", expected: "partly", wrong: ["sorted"] },
  { id: "binary-list", kind: "list", ...BINARY_SEARCH, sentence: "Sorted list. Halves each time. Log steps.", expected: "partly", wrong: [] },
  // Vaccines
  { id: "vaccines-lands", kind: "lands", ...VACCINES, sentence: "A vaccine gives your immune system a safe practice run on a germ, so it remembers and can fight the real thing quickly.", expected: "it", wrong: [] },
  { id: "vaccines-lands-analogy", kind: "lands", ...VACCINES, sentence: "It's a wanted poster for a germ: your body studies the picture, so it spots and catches the real one fast.", expected: "it", wrong: [] },
  { id: "vaccines-main-wrong", kind: "main-claim-wrong", ...VACCINES, sentence: "A vaccine works by putting antibiotics in your blood that kill the germ when it arrives.", expected: "notquite", wrong: ["harmless-piece"] },
  { id: "vaccines-thin", kind: "too-thin", ...VACCINES, sentence: "Vaccines protect you from diseases.", expected: "partly", wrong: [] },
];
