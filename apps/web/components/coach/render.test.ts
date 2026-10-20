import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { UIMessage } from "ai";
import { samplePlan } from "@/lib/learning/fixtures";
import type { EvidenceAssessment } from "@/lib/learning/schemas";
import { AssessmentView } from "./assessment-view";
import { ChallengeBrief } from "./challenge-brief";
import { CoachText } from "./coach-text";
import { Conversation } from "./conversation";
import { completeProposals } from "./assessment";

const challenge = samplePlan.challenges[0]!;
const nodes = samplePlan.map.nodes;
const noop = () => {};

const full: EvidenceAssessment = {
  headline: "You explained a neuron in your own words, bias included.",
  demonstrated: [{ nodeId: nodes[1]!.id, strength: "solid", quote: "multiplies each by a weight" }],
  rubric: [
    { criterion: "Names the weights", status: "shown", note: "You said it plainly." },
    { criterion: "Explains the bias", status: "partly", note: "Close." },
    { criterion: "Squashing", status: "not-yet", note: "Didn't come up." },
  ],
  misconceptions: [{ nodeId: nodes[2]!.id, belief: "Bias might be the same as a weight.", repair: "Nudge only the bias and watch." }],
  proposedUpdates: [
    { nodeId: nodes[1]!.id, to: "demonstrated", reason: "Clear and yours." },
    { nodeId: nodes[2]!.id, to: "engaged", reason: "On the way." },
  ],
  nextStep: "Try a second layer.",
};

const base = {
  assessment: undefined,
  phase: "done" as const,
  error: null,
  nodes,
  save: "saved" as const,
  proposals: completeProposals(full),
  decisions: {},
  onToggle: noop,
  accepting: false,
  acceptError: null,
  accepted: null,
  alreadyDecided: false,
  onAccept: noop,
  onRetryAssess: noop,
  onRetrySave: noop,
  onStop: noop,
  onBack: noop,
  onClose: noop,
};
const view = (over: Record<string, unknown>) => renderToStaticMarkup(h(AssessmentView, { ...base, ...over } as never));

describe("AssessmentView renders every stage of a stream", () => {
  it("reading, before anything has arrived", () => {
    const html = view({ phase: "reading", assessment: undefined });
    expect(html).toContain("Reading your conversation");
    expect(html).toContain("Stop");
  });

  it("copes with half-arrived partials", () => {
    const html = view({
      phase: "reading",
      assessment: { headline: "You explained", demonstrated: [{ nodeId: nodes[1]!.id }, undefined, { nodeId: nodes[2]!.id, quote: "squa" }], rubric: [{ criterion: "Names" }, {}], misconceptions: [{}], proposedUpdates: [{ nodeId: "x" }] },
    });
    expect(html).toContain("You explained");
    expect(html).toContain("squa");
  });

  it("done: shows quotes, rubric words, second look, and map offers with switches", () => {
    const html = view({ assessment: full });
    for (const s of ["multiplies each by a weight", "Shown", "Partly there", "Not yet", "Worth a second look", "Try this:", "Want to move it?", "Add 2 to my map", "Where I’d go next"]) {
      expect(html).toContain(s);
    }
    expect(html).toContain('role="switch"');
    expect(html).not.toMatch(/\b\d+%/); // no percentages as judgement
  });

  it("declining everything is a real, named choice", () => {
    const html = view({ assessment: full, decisions: Object.fromEntries(completeProposals(full).map((p) => [p.nodeId, false])) });
    expect(html).toContain("Keep my map as it is");
  });

  it("won't let the learner accept before the read is saved", () => {
    const html = view({ assessment: full, save: "pending" });
    expect(html).toContain("Saving this read");
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Add 2 to my map/);
  });

  it("after accepting: the earned moment", () => {
    const html = view({ assessment: full, accepted: [{ nodeId: nodes[1]!.id, to: "demonstrated" }] });
    expect(html).toContain("Your map just grew.");
    expect(html).toContain("See it on the map");
  });

  it("a read with only suspected misconceptions can still be accepted, into the queue", () => {
    const html = view({ assessment: { ...full, proposedUpdates: [] }, proposals: [] });
    expect(html).toContain("Add to my next steps");
    expect(html).toContain("goes to the top of your Next up");
    expect(html).not.toContain("Keep talking it through");
  });

  it("a re-check that clears its repair says so", () => {
    const html = view({ assessment: full, accepted: [{ nodeId: nodes[1]!.id, to: "demonstrated" }], repairCleared: true });
    expect(html).toContain("cleared up");
  });

  it("failure and stopped states recover gracefully", () => {
    expect(view({ phase: "failed", error: "Something got in the way." })).toContain("Try the read again");
    expect(view({ phase: "failed", error: null })).toContain("Stopped there.");
  });

  it("an empty read is still kind", () => {
    const html = view({ assessment: { ...full, demonstrated: [], proposedUpdates: [], misconceptions: [] }, proposals: [] });
    expect(html).toContain("Nothing to lock in just yet");
    expect(html).toContain("Keep talking it through");
  });
});

describe("AssessmentView settles a Follow-up Challenge", () => {
  const nodeId = nodes[1]!.id;
  const label = nodes[1]!.label;
  const followUp = (over: Record<string, unknown>) => ({ nodeId, held: false, reopen: null, reopenOn: false, onToggleReopen: noop, outcome: null, ...over });
  const reopen = { nodeId, to: "engaged" as const, reason: "The new setting surfaced a fuzzier picture.", repair: "Sketch one neuron again." };
  const quiet = { ...full, proposedUpdates: [], misconceptions: [] };

  it("held up: always something to settle, even with nothing to move", () => {
    const html = view({ assessment: quiet, proposals: [], followUp: followUp({ held: true }) });
    expect(html).toContain(`${label} held up.`);
    expect(html).toContain("Mark it held up");
    expect(html).not.toContain("Keep talking it through");
  });

  it("a proposed move back is gentle, off by default, and its repair lives with it", () => {
    const html = view({
      assessment: { ...full, misconceptions: [{ nodeId, belief: "Bias is a weight.", repair: reopen.repair }] },
      proposals: [],
      followUp: followUp({ reopen }),
    });
    expect(html).toContain(`Give ${label} another pass?`);
    expect(html).toContain(reopen.reason);
    expect(html).toContain('aria-checked="false"');
    expect(html).toContain("Keep it demonstrated");
    expect(html).not.toContain("Bias is a weight."); // not offered as a separate repair
    expect(view({ assessment: quiet, proposals: [], followUp: followUp({ reopen, reopenOn: true }) })).toContain("Move it back to engaged");
  });

  it("a read that settles nothing brings it back another day", () => {
    expect(view({ assessment: quiet, proposals: [], followUp: followUp({}) })).toContain("Bring it back another day");
  });

  it("after deciding: held up, re-opened, or later — in words", () => {
    const after = (result: string, nextRound: number | null, accepted: unknown[] = []) =>
      view({ assessment: quiet, proposals: [], accepted, followUp: followUp({ outcome: { nodeId, round: 3, result, nextRound } }) });
    expect(after("held-up", null)).toContain("last follow-up");
    expect(after("held-up", 2)).toContain("One more fresh situation");
    const back = after("reopened", null, [{ nodeId, to: "engaged" }]);
    expect(back).toContain(`${label} is back to engaged.`);
    expect(back).not.toContain("Now engaged"); // a move back isn't a bloom
    expect(after("later", null)).toContain(`${label} stays demonstrated.`);
  });
});

const msg = (role: "user" | "assistant", text: string, id = text.slice(0, 6)): UIMessage => ({ id, role, parts: [{ type: "text", text }] });
const convo = (over: Record<string, unknown>) =>
  renderToStaticMarkup(
    h(Conversation, {
      challenge,
      nodes,
      messages: [],
      status: "ready",
      error: null,
      draft: "",
      onDraftChange: noop,
      onSend: noop,
      onStop: noop,
      onRetry: noop,
      onStartOver: noop,
      focusComposer: false,
      assess: { canAssess: false, emphasise: false, hasAssessment: false, stale: false, onAssess: noop, onPeek: noop },
      ...over,
    } as never),
  );

describe("Conversation", () => {
  it("opens with the challenge, the coach's invitation and starters", () => {
    const html = convo({});
    expect(html).toContain(challenge.title.length ? challenge.prompt.slice(0, 20) : "");
    expect(html).toContain("Pretend I haven&#x27;t seen the video");
    expect(html).toContain("I&#x27;m not sure where to start");
  });

  it("shows the thinking state, a streaming caret and an error with recovery", () => {
    expect(convo({ messages: [msg("user", "A neuron sums things")], status: "submitted" })).toContain("Reading what you wrote");
    expect(convo({ messages: [msg("user", "hi there friend"), msg("assistant", "Say more about the **weights**?")], status: "streaming" })).toContain("<strong");
    const err = convo({ messages: [msg("user", "hello there")], status: "error", error: "We lost the thread for a moment." });
    expect(err).toContain("What you wrote is safe.");
    expect(err).toContain("Try again");
  });

  it("offers the read once there is enough to read, and says so in words", () => {
    const html = convo({
      messages: [msg("user", "x".repeat(60)), msg("assistant", "Nice."), msg("user", "y".repeat(80))],
      assess: { canAssess: true, emphasise: true, hasAssessment: false, stale: false, onAssess: noop, onPeek: noop },
    });
    expect(html).toContain("See what I showed");
    expect(html).toContain("I think I&#x27;ve got plenty to go on.");
  });

  it("keeps the conversation honest after a read exists", () => {
    const html = convo({
      messages: [msg("user", "x".repeat(60))],
      assess: { canAssess: true, emphasise: false, hasAssessment: true, stale: true, onAssess: noop, onPeek: noop },
    });
    expect(html).toContain("Read it again");
  });
});

describe("pieces", () => {
  it("renders the brief expanded and collapsed", () => {
    const open = renderToStaticMarkup(h(ChallengeBrief, { challenge, nodes, collapsed: false, onToggle: noop }));
    expect(open).toContain("What I’ll be listening for");
    const folded = renderToStaticMarkup(h(ChallengeBrief, { challenge, nodes, collapsed: true, onToggle: noop }));
    expect(folded).toContain('aria-expanded="false"');
  });

  it("renders coach markdown as elements, never raw HTML", () => {
    const html = renderToStaticMarkup(h(CoachText, { text: "Try **this** <script>x</script>\n\n- one\n- two" }));
    expect(html).toContain("<strong");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("<ul");
  });

  it("renders stray LaTeX maths as plain text, and leaves prices alone", () => {
    const html = renderToStaticMarkup(
      h(CoachText, { text: "So $\\delta_2$ is $(3 \\times 1)$, and $\\delta_2 \\times W_2$ needs $dC/dz$. It cost $5 and $10." }),
    );
    expect(html).not.toContain("$\\");
    expect(html).toContain("So δ₂ is (3 × 1), and δ₂ × W₂ needs dC/dz.");
    expect(html).toContain("It cost $5 and $10.");
  });
});
