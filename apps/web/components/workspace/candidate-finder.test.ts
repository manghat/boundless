import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { gapTargetHash } from "@/lib/learning/finder";
import type { ResourceCandidate } from "@/lib/learning/schemas";
import { CandidateFinder } from "./candidate-finder";
import type { WorkspaceFind } from "./types";

const esc = (text: string) => text.replaceAll("'", "&#x27;").replaceAll("&", "&amp;");

const gap = {
  id: "gap-chain-rule",
  nodeId: null,
  title: "Chain rule intuition",
  closureTarget: "Explain why backprop multiplies local gradients",
  resourceCriteria: "A visual walkthrough of backprop on a tiny network",
};

function candidate(id: string, verdict: ResourceCandidate["verdict"], headline: string): WorkspaceFind["candidates"][number] {
  return {
    id,
    resource: {
      provider: "youtube",
      externalId: "Ilg3gGewQ5U",
      url: "https://www.youtube.com/watch?v=Ilg3gGewQ5U",
      title: `Video ${id}`,
      author: "3Blue1Brown",
      thumbnailUrl: "https://i.ytimg.com/vi/Ilg3gGewQ5U/hqdefault.jpg",
      durationSeconds: 840,
    },
    verdict,
    window: { start: 190, end: 560 },
    headline,
    provenance: "It animates the chain rule on a tiny network.",
    freshness: { publishedAt: "2017-11-03", pace: "settled", note: null },
    confidence: "confident",
    status: "offered",
  };
}

function find(over: Partial<WorkspaceFind> = {}): WorkspaceFind {
  return { gapId: gap.id, gapTargetHash: gapTargetHash(gap), searchedFor: ["backprop chain rule visual"], createdAt: "2026-10-01T10:00:00.000Z", candidates: [], ...over };
}

const render = (saved?: WorkspaceFind) => renderToString(createElement(CandidateFinder, { outcomeId: "out_1", gap, saved }));

describe("CandidateFinder (server render)", () => {
  it("offers to search when nothing has been found yet", () => {
    const html = render();
    expect(html).toContain("Find something for this");
  });

  it("shows saved candidates best first, at most two, with the window as timestamps", () => {
    const html = render(
      find({
        candidates: [
          candidate("a", "partly", "Gets you halfway there."),
          candidate("b", "closes", "The stretch from 3:10 is exactly it."),
          candidate("c", "partly", "A third option."),
        ],
      }),
    );
    expect(html).not.toContain("Find something for this");
    expect(html.indexOf(esc("The stretch from 3:10 is exactly it."))).toBeLessThan(html.indexOf(esc("Gets you halfway there.")));
    expect(html).not.toContain("A third option.");
    expect(html).toContain("3:10–9:20");
    expect(html).toContain("Closes this gap");
    expect(html).toContain("Why this one");
  });

  it("is honest when nothing passed", () => {
    const html = render(find());
    expect(html).toContain(esc("Couldn’t find a good one yet. Here’s what to search for."));
    expect(html).toContain(gap.resourceCriteria);
    expect(html).toContain("backprop chain rule visual");
  });

  it("treats results for an earlier gap target as stale", () => {
    const html = render(find({ gapTargetHash: "deadbeef", candidates: [candidate("a", "closes", "Old news.")] }));
    expect(html).not.toContain("Old news.");
    expect(html).toContain("Look again for this");
  });
});
