import { describe, expect, it } from "vitest";
import { wonderingsOf } from "./asked";

const ask = (question: string, about: "this-step" | "later" | "elsewhere") => ({ question, about, answer: null, stop: null });

describe("wonderings at the close", () => {
  it("keeps only the questions that point somewhere new, in order, once each", () => {
    const steps = [
      { judgement: { asked: [ask("Why is it blue and not violet?", "elsewhere"), ask("Does red scatter at all?", "this-step")] } },
      { judgement: null },
      { judgement: { asked: [ask("why is it blue and not violet", "elsewhere"), ask("What about clouds?", "elsewhere"), ask("When do sunsets come in?", "later")] } },
      {},
    ];
    expect(wonderingsOf(steps)).toEqual(["Why is it blue and not violet?", "What about clouds?"]);
  });

  it("is empty when nothing was asked, including on judgements stored before questions were kept", () => {
    expect(wonderingsOf([{ judgement: { asked: [] } }, { judgement: {} }])).toEqual([]);
  });
});
