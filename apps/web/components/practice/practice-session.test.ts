import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { practiceView, reduce, startPractice, type PracticeState } from "@/lib/learning/practice";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => createElement("a", { href, ...rest }, children) }));

const { PracticeSession } = await import("./practice-session");

/** Two problems: the first answered and judged, the second waiting on the learner with one hint taken. */
function midway(): PracticeState {
  let s = startPractice({
    id: "prc_1",
    outcomeId: "out_1",
    outcomeLabel: "Explain attention",
    facts: [
      { id: "f1", conceptKey: "softmax", conceptLabel: "Softmax", statement: "Softmax weights add up to one.", recent: false },
      { id: "f2", conceptKey: "queries-keys", conceptLabel: "Queries & keys", statement: "A score is a query dotted with a key.", recent: true },
    ],
  });
  const step = (e: Parameters<typeof reduce>[1]) => (s = reduce(s, e).state);
  step({ type: "start" });
  step({ type: "problem-set", problem: { question: "Three friends split a bill by scores. What must the shares do?", hints: ["h1", "h2", "w1"] } });
  step({ type: "answer", answer: "They add up to the whole bill.", thinking: "", gut: "sure" });
  step({ type: "judged", judgement: { verdict: "it", held: [], missing: [], creditedMove: null, misconception: null, reply: "Exactly the point." } });
  step({ type: "problem-set", problem: { question: "A librarian matches a request to shelf labels. How is each match scored?", hints: ["First nudge", "h2", "w2"] } });
  step({ type: "hint" });
  return s;
}

const render = (s: PracticeState) => renderToString(createElement(PracticeSession, { initial: practiceView(s), outcomeHref: "/o/out_1" }));

describe("A Spot the mistake problem", () => {
  const set = () => {
    let s = startPractice({ id: "prc_1", outcomeId: "out_1", outcomeLabel: "Explain falling", facts: [{ id: "f1", conceptKey: "falling", conceptLabel: "Falling", statement: "All things fall alike.", recent: false, mode: "mistake", plant: "heavy things fall faster" }] });
    s = reduce(s, { type: "start" }).state;
    return reduce(s, { type: "problem-set", problem: { question: "What's wrong here?", hints: ["a", "b", "c"], worked: ["Two balls drop.", "The steel one lands first."], plantedWrongIdea: "heavy things fall faster", plantedStep: 2 } }).state;
  };

  it("shows the worked answer as a quoted block, above the question, with no persona and no plant", () => {
    const html = render(set());
    const block = html.slice(html.indexOf("<blockquote"), html.indexOf("</blockquote>"));
    expect(html).toContain("Someone worked it out like this:");
    expect(block).toContain("Two balls drop.");
    expect(block).toContain("The steel one lands first.");
    expect(html.indexOf("</blockquote>")).toBeLessThan(html.indexOf("What&#x27;s wrong here?"));
    expect(html).not.toContain("heavy things fall faster");
  });

  it("numbers the steps, and its last rung points at a step rather than showing a worked one", () => {
    const html = render(reduce(reduce(set(), { type: "hint" }).state, { type: "hint" }).state);
    expect(html).toContain("<ol");
    expect(html).toContain("Point to the step");
    const pointed = render(reduce(reduce(reduce(set(), { type: "hint" }).state, { type: "hint" }).state, { type: "hint" }).state);
    expect(pointed).not.toContain("Worked step");
  });

  it("sits second on the rail, current while it's live", () => {
    const html = render(set());
    const rail = html.slice(html.indexOf('aria-label="Modes"'), html.indexOf("</ol>", html.indexOf('aria-label="Modes"')));
    expect(rail).toMatch(/aria-current="step"[^>]*>[^]*?Spot the mistake/);
    expect(rail.indexOf("Spot the mistake")).toBeGreaterThan(rail.indexOf("Recall"));
    expect(rail.indexOf("Spot the mistake")).toBeLessThan(rail.indexOf("Tell apart"));
  });

  it("shows no worked block on any other problem", () => expect(render(midway())).not.toContain("Someone worked it out"));
});

describe("The Practice Session stack", () => {
  it("keeps earlier problems above, dimmed, with the live one below", () => {
    const html = render(midway());
    const first = html.indexOf("Three friends split a bill");
    const second = html.indexOf("A librarian matches a request");
    expect(first).toBeGreaterThan(-1);
    expect(second).toBeGreaterThan(first);
    expect(html.match(/data-past="true"/g)).toHaveLength(1);
    expect(html).toContain("That&#x27;s it.");
  });

  it("reveals the target only after the verdict", () => {
    const html = render(midway());
    expect(html).toContain("This was Softmax");
    expect(html).toContain("Softmax weights add up to one.");
    expect(html).not.toContain("Queries &amp; keys");
    expect(html).not.toContain("A score is a query dotted with a key.");
  });

  it("keeps a rail of modes in view, with the live problem's mode current", () => {
    const html = render(midway());
    const rail = html.slice(html.indexOf('aria-label="Modes"'), html.indexOf("</ol>", html.indexOf('aria-label="Modes"')));
    expect(rail).toContain("Recall");
    expect(rail).toContain("Tell apart");
    expect(rail).toContain("Chain");
    expect(rail).toMatch(/aria-current="step"[^>]*>[^]*?Recall/);
    // No counts anywhere: the rail says where practice is going, not how much was done.
    expect(rail.slice(rail.indexOf(">") + 1).replace(/<[^>]*>/g, "")).toBe("RecallSpot the mistakeTell apartChain");
  });

  it("keeps a map in view that lights each concept as it is met, unnamed until then", () => {
    const html = render(midway());
    const map = html.slice(html.indexOf('aria-label="Concepts met"'), html.indexOf("</ul>", html.indexOf('aria-label="Concepts met"')));
    expect(map).toContain("Softmax");
    expect(map).toContain('data-lit="held"');
    expect(map).toContain('data-lit="dark"');
    expect(map).not.toContain("Queries");
  });

  it("shows the hints taken so far and the next rung, a recent Fact's gap note, and a quiet link to what an answer wrote", () => {
    const html = render(midway());
    expect(html).toContain("First nudge");
    expect(html).not.toContain(">h2<");
    expect(html).toContain("A narrower nudge");
    expect(html).toContain("after a gap");
    expect(html).toContain("What this wrote");
  });
});

describe("Where the learner came from", () => {
  it("shows the strip above the stack", () => {
    const html = render({ ...midway(), entry: { kind: "video", title: "Attention in 5 minutes" } });
    expect(html).toContain("After watching");
    expect(html).toContain("Attention in 5 minutes");
  });

  it("an idle-closed session says so quietly, and a Straight to practice close says where an Untangle begins", () => {
    const html = render({ ...midway(), status: "closed", closedIdle: true, entry: { kind: "straight" } });
    expect(html).toContain("closed itself after a while away");
    expect(html).toContain("begins where your answers stopped landing");
  });
});

describe("The offer at a Practice Session's close", () => {
  const closed = (patch: Partial<PracticeState>): PracticeState => ({
    ...midway(),
    status: "closed",
    moment: { lean: "Softmax is a share-out.", start: "Next time, start from the shares." },
    offer: {
      demonstrated: [{ key: "softmax", label: "Softmax", path: "composition" }],
      heldBack: [{ key: "queries-keys", label: "Queries & keys", beliefs: ["Keys are the answers"] }],
      anotherPass: [{ key: "scaling", label: "Scaling", why: "confident" }],
    },
    ...patch,
  });

  it("offers Demonstrated, says what a wrong idea holds back without naming it, and asks about another pass", () => {
    const html = render(closed({}));
    expect(html).toContain("Call Softmax demonstrated?");
    expect(html).toContain("Queries &amp; keys");
    expect(html).toContain("wrong idea");
    expect(html).not.toContain("Keys are the answers");
    expect(html).toContain("Give Scaling another pass?");
    expect(html).toContain("Not now");
  });

  it("says what moved once the learner has answered, and offers nothing more", () => {
    const html = render(closed({ offerAnswer: { demonstrated: ["softmax"], anotherPass: [] } }));
    expect(html).toContain("Softmax now shows as demonstrated");
    expect(html).not.toContain("Not now");
  });
});
