import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { reduce, startArticulation, type ArticulationEvent, type ArticulationState } from "@/lib/learning/articulation";
import { OutcomeReflection } from "./outcome-reflection";

const DRAFTS = [
  { shownBy: "building a small app that fetches live data", capability: "Build a small React app that fetches live data", bloom: "create" as const },
  { shownBy: "explaining to a teammate when a component re-renders", capability: "Explain when a React component re-renders", bloom: "understand" as const },
];

function after(events: ArticulationEvent[]): ArticulationState {
  let s = startArticulation({ at: 0, startingPoint: "new" });
  for (const e of events) s = reduce(s, e).state;
  return s;
}

const typed: ArticulationEvent = { type: "goal-typed", words: "learn React" };
const forWork: ArticulationEvent = { type: "purpose", purpose: { option: "for-work" } };
const drafted: ArticulationEvent = { type: "drafted", request: 1, reply: { drafts: DRAFTS, oneKind: null } };

const render = (state: ArticulationState, extra: Partial<Parameters<typeof OutcomeReflection>[0]> = {}) =>
  renderToString(createElement(OutcomeReflection, { state, send: () => {}, onOpen: () => {}, opening: false, error: null, ...extra }));

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&");

describe("The Outcome Reflection on Learner Home", () => {
  it("opens as a guess with the purpose tray, the learner's words in the sentence and nothing pre-selected", () => {
    const html = render(after([typed]));
    expect(text(html)).toContain("Sounds like you want to learn React");
    expect(text(html)).toContain("Close?");
    for (const label of ["For work", "A project of mine", "Curiosity", "To teach someone", "In my words…", "No particular reason"]) expect(text(html)).toContain(label);
    expect(html).not.toContain('aria-pressed="true"');
    expect(html).not.toContain('aria-checked="true"');
  });

  it("shows the empty parts as dashed placeholders", () => {
    const html = render(after([typed]));
    expect(html.match(/data-slot-empty="true"/g)).toHaveLength(2);
    expect(text(html)).toContain("how you'd show it");
  });

  it("keeps That's it shut until the learner has touched a part", () => {
    expect(render(after([typed]))).toMatch(/<button[^>]*disabled=""[^>]*>That’s it/);
  });

  it("shows a quiet wait while drafting", () => {
    expect(render(after([typed, forWork]))).toContain('aria-busy="true"');
  });

  it("offers only the drafts' Shown By phrases, not their capabilities", () => {
    const html = text(render(after([typed, forWork, drafted])));
    expect(html).toContain("explaining to a teammate when a component re-renders");
    expect(html).not.toContain("Explain when a React component re-renders");
  });

  it("brings in the picked capability, puts the starting point beside the sentence, pre-filled, and unlocks That's it", () => {
    const html = render(after([typed, forWork, drafted, { type: "shown-by-picked", index: 1 }]));
    expect(text(html)).toContain("Sounds like you want to explain when a React component re-renders, for work, and you'd show it by explaining to a teammate when a component re-renders.");
    expect(text(html)).toContain("Starting from");
    expect(html).toMatch(/aria-checked="true"[^>]*>New to me/);
    expect(html).not.toMatch(/<button[^>]*disabled=""[^>]*>That’s it/);
  });

  it("offers to try again when the draft failed", () => {
    expect(text(render(after([typed, forWork, { type: "draft-failed", request: 1 }])))).toContain("Try again");
  });

  it("offers Open this outcome once confirmed", () => {
    const s = after([typed, forWork, drafted, { type: "shown-by-picked", index: 0 }, { type: "thats-it", at: 1 }]);
    const html = text(render(s));
    expect(html).toContain("Open this outcome");
    expect(html).not.toContain("Close?");
  });

  it("never names a ladder", () => {
    const html = text(render(after([typed, forWork, drafted, { type: "shown-by-picked", index: 0 }])));
    expect(html).not.toMatch(/higher|step up|level up/i);
  });
});

describe("The Outcome Reflection: Not quite and kind tension", () => {
  const whole = [typed, forWork, drafted, { type: "shown-by-picked", index: 1 }] as ArticulationEvent[];
  const reopenShownBy: ArticulationEvent[] = [...whole, { type: "not-quite" }, { type: "reopen", part: "shownBy" }, { type: "alternatives", request: 1, reply: { alternatives: ["sketching the render cycle on a whiteboard", "answering a teammate's question"] } }];
  const kindFirst = (events: ArticulationEvent[]) => {
    let s = startArticulation({ at: 0, startingPoint: "new", chosenKind: "create" });
    for (const e of events) s = reduce(s, e).state;
    return s;
  };
  const tension = () =>
    kindFirst([typed, forWork, { type: "drafted", request: 1, reply: { drafts: DRAFTS, oneKind: "create" } }, { type: "shown-by-own", words: "explain it to a friend" }, { type: "reinferred", request: 1, reply: { bloom: "understand" } }]);

  it("puts Not quite beside That's it, with equal weight, once the sentence is whole", () => {
    const html = render(after(whole));
    expect(text(html)).toContain("Not quite");
    expect(html).not.toMatch(/aria-disabled="true"[^>]*>Not quite/);
  });

  it("asks which part is off in place of Close?, with no buttons under it", () => {
    const html = text(render(after([...whole, { type: "not-quite" }])));
    expect(html).toContain("Which part’s off? Tap it in the sentence.");
    expect(html).not.toContain("Close?");
    expect(html).not.toContain("That’s it");
  });

  it("offers the reopened slot's alternatives plus In my words…", () => {
    const html = text(render(after(reopenShownBy)));
    expect(html).toContain("sketching the render cycle on a whiteboard");
    expect(html).toContain("In my words…");
    expect(html).not.toContain(DRAFTS[0]!.shownBy);
  });

  it("offers the capability's rewordings when that part is reopened", () => {
    const s = after([...whole, { type: "not-quite" }, { type: "reopen", part: "capability" }, { type: "alternatives", request: 1, reply: { alternatives: ["Walk a teammate through why a component re-renders"] } }]);
    const html = text(render(s));
    expect(html).toContain("Walk a teammate through why a component re-renders");
    expect(html).toContain("In my words…");
  });

  it("doesn't offer Not quite again after the round", () => {
    const s = after([...reopenShownBy, { type: "alternative-picked", part: "shownBy", text: "sketching the render cycle on a whiteboard" }]);
    const html = render(s);
    expect(html).toMatch(/aria-disabled="true"[^>]*>Not quite/);
    expect(text(html)).toContain("Close?");
  });

  it("names the kind tension in place of Close?, with keep and switch, and never alongside Which part's off", () => {
    const html = text(render(tension()));
    expect(html).toContain("You picked Build with it, but ‘explain it to a friend’ sounds more like Explain it. Which is closer?");
    expect(html).toContain("Build with it, redraft how I’d show it");
    expect(html).toMatch(/Explain it/);
    expect(html).not.toContain("Which part’s off?");
    expect(html).not.toContain("Close?");
    expect(html).not.toContain("Not quite");
  });

  it("shows a quiet kind chip once Shown By is in, which just changes when the level is re-read", () => {
    const before = after(whole);
    expect(text(render(before))).toContain("Kind: Explain it");
    const moved = reduce(reduce(before, { type: "shown-by-own", words: "fixing the re-render bug in our checkout" }).state, { type: "reinferred", request: 1, reply: { bloom: "apply" } }).state;
    const html = text(render(moved));
    expect(html).toContain("Kind: Use it");
    expect(html).not.toContain("Which part’s off?");
  });
});
