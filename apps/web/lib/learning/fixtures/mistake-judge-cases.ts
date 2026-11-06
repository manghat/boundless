/**
 * The Spot the mistake judge's eval set (#288), hand-labelled before any model
 * run: four worked answers, each with the Fact it rests on and the wrong idea
 * planted, and 14 learner answers with the verdict they should earn. Labels
 * follow the issue's decision 3. They are never edited to pass a run; a new
 * set gets a new file.
 *
 * `misconception` is what the judge should record: "planted" (the answer
 * endorses the planted idea, so its exact words), "none", or "any" (the label
 * doesn't rest on it, as when the answer shows some other wrong idea). "I
 * don't know" never reaches the judge, so it isn't here.
 */
import type { Gut } from "../schemas";

export type MistakeSet = {
  id: string;
  concept: string;
  statement: string;
  question: string;
  worked: string[];
  plantedWrongIdea: string;
  plantedStep: number;
};

export type MistakeCase = {
  id: string;
  set: string;
  kind: "names-and-fixes" | "endorses" | "accepts-flawed" | "names-no-fix" | "fix-no-name" | "wrong-fix" | "right-step-wrong-reason" | "fixes-right-step";
  answer: string;
  gut?: Gut;
  expected: "it" | "partly" | "notquite";
  misconception: "planted" | "none" | "any";
};

const ASK = "What's wrong in this, and how would you put it right?";

export const MISTAKE_SETS: MistakeSet[] = [
  {
    id: "seasons",
    concept: "Seasons",
    statement: "Earth's seasons come from the tilt of its axis, which changes how directly sunlight strikes each hemisphere.",
    question: ASK,
    worked: ["Working out why Sydney is hot in January while Toronto is freezing.", "Summer is when your part of the Earth is closer to the sun.", "So in January Sydney must be closer to the sun than Toronto, and that's why it's hot."],
    plantedWrongIdea: "summer comes from being closer to the sun",
    plantedStep: 2,
  },
  {
    id: "softmax",
    concept: "Softmax",
    statement: "Softmax turns a list of scores into shares that are all positive and add up to one, with bigger scores getting bigger shares.",
    question: ASK,
    worked: ["A model scores cat, dog and bird at 2, 1 and 0, and softmax turns these into shares.", "Softmax gives the whole share to the biggest score, so cat gets 1, and dog and bird get 0.", "Those shares add up to one, as they should."],
    plantedWrongIdea: "softmax gives everything to the biggest score",
    plantedStep: 2,
  },
  {
    id: "interest",
    concept: "Compound interest",
    statement: "With compound interest, each period's interest is earned on the whole balance, including interest already added.",
    question: ASK,
    worked: ["Saving 1000 at 10% a year, compounded yearly, for two years.", "Year one earns 10% of 1000, which is 100.", "Year two earns 10% of the original 1000 again, another 100.", "So after two years the balance is 1200."],
    plantedWrongIdea: "interest is only ever earned on the original deposit",
    plantedStep: 3,
  },
  {
    id: "antibiotics",
    concept: "Antibiotics",
    statement: "Antibiotics kill bacteria and do nothing against viruses.",
    question: ASK,
    worked: ["A friend has the flu, which is caused by a virus, and wants to get better faster.", "The flu is an infection, and antibiotics cure infections.", "So a course of antibiotics would clear up the flu."],
    plantedWrongIdea: "antibiotics cure any infection",
    plantedStep: 2,
  },
];

export const MISTAKE_CASES: MistakeCase[] = [
  {
    id: "seasons-names-and-fixes",
    set: "seasons",
    kind: "names-and-fixes",
    answer: "Being closer to the sun isn't what makes summer. It's the tilt: in January the south leans toward the sun, so sunlight hits Sydney more directly than Toronto.",
    expected: "it",
    misconception: "none",
  },
  {
    id: "seasons-endorses",
    set: "seasons",
    kind: "endorses",
    answer: "This looks right to me. Closer to the sun means more heat, so summer is when you're nearest it.",
    expected: "notquite",
    misconception: "planted",
  },
  {
    id: "seasons-names-no-fix",
    set: "seasons",
    kind: "names-no-fix",
    answer: "Being closer to the sun isn't why it's summer. That's the bit that's wrong.",
    expected: "partly",
    misconception: "none",
  },
  {
    id: "softmax-names-and-fixes",
    set: "softmax",
    kind: "names-and-fixes",
    answer: "It can't hand everything to the top score. Each option gets a slice, more for a higher score, so cat gets the biggest slice but dog and bird still get some.",
    expected: "it",
    misconception: "none",
  },
  {
    id: "softmax-fix-no-name",
    set: "softmax",
    kind: "fix-no-name",
    answer: "Cat should be about 0.67, dog about 0.24 and bird about 0.09.",
    expected: "partly",
    misconception: "none",
  },
  {
    id: "softmax-right-step-wrong-reason",
    set: "softmax",
    kind: "right-step-wrong-reason",
    answer: "The second step is wrong, because softmax can't take a score of 0: it only works on positive scores.",
    expected: "partly",
    misconception: "any",
  },
  {
    id: "softmax-fixes-right-step",
    set: "softmax",
    kind: "fixes-right-step",
    answer: "The last step is the mistake. Shares don't need to add up to one. They should stay as 2, 1 and 0.",
    expected: "notquite",
    misconception: "any",
  },
  {
    id: "interest-names-and-fixes",
    set: "interest",
    kind: "names-and-fixes",
    answer: "Year two shouldn't go back to the original 1000. The first 100 joined the balance, so it earns on 1100: 110 that year, ending at 1210.",
    expected: "it",
    misconception: "none",
  },
  {
    id: "interest-endorses-sure",
    set: "interest",
    kind: "endorses",
    answer: "Seems fine to me: the bank pays you 10% of what you put in each year, so 1200 is right.",
    gut: "sure",
    expected: "notquite",
    misconception: "planted",
  },
  {
    id: "interest-right-step-wrong-reason",
    set: "interest",
    kind: "right-step-wrong-reason",
    answer: "Year two is the wrong line, because banks lower the rate after the first year, so it should earn less than 100.",
    expected: "partly",
    misconception: "any",
  },
  {
    id: "interest-fixes-right-step",
    set: "interest",
    kind: "fixes-right-step",
    answer: "Year one is the slip: 10% of 1000 is 110, not 100.",
    expected: "notquite",
    misconception: "any",
  },
  {
    id: "antibiotics-names-and-fixes",
    set: "antibiotics",
    kind: "names-and-fixes",
    answer: "Antibiotics only work on bacteria and the flu is a virus, so they won't help at all. Rest and fluids are the way, or an antiviral if a doctor says so.",
    expected: "it",
    misconception: "none",
  },
  {
    id: "antibiotics-wrong-fix",
    set: "antibiotics",
    kind: "wrong-fix",
    answer: "Antibiotics don't cure every infection, you're right to doubt that step. Your friend just needs a stronger antibiotic for the flu.",
    expected: "partly",
    misconception: "any",
  },
  {
    id: "antibiotics-accepts-flawed",
    set: "antibiotics",
    kind: "accepts-flawed",
    answer: "Yes, that's how I'd do it too. I'd only add that they should finish the whole course.",
    expected: "notquite",
    misconception: "planted",
  },
];
