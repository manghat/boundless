import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { gapTargetHash } from "@/lib/learning/finder";
import type { ResourceCandidate } from "@/lib/learning/schemas";
import { CandidateFinder, gapFinderTarget, previewSrc } from "./candidate-finder";
import type { WorkspaceFind } from "./types";

const esc = (text: string) => text.replaceAll("'", "&#x27;").replaceAll("&", "&amp;");

const gap = {
  id: "gap-chain-rule",
  attachmentId: "att_1",
  key: "att_1:gap-chain-rule",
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
  return { attachmentId: gap.attachmentId, gapId: gap.id, gapTargetHash: gapTargetHash(gap), searchedFor: ["backprop chain rule visual"], searchSkipped: false, createdAt: "2026-10-01T10:00:00.000Z", candidates: [], ...over };
}

const render = (saved?: WorkspaceFind, target = gapFinderTarget(gap)) =>
  renderToString(createElement(CandidateFinder, { target, saved, onAttached: () => {} })).replaceAll("<!-- -->", "");

/** A candidate Broadly tried because it already knew the video (a Known Video). */
function known(id: string, verdict: ResourceCandidate["verdict"], headline: string, over: Partial<WorkspaceFind["candidates"][number]> = {}): WorkspaceFind["candidates"][number] {
  return { ...candidate(id, verdict, headline), source: "common-ground", match: { concept: "Ilg3gGewQ5U/chain-rule", commonIdea: "Ilg3gGewQ5U/chain-rule" }, ...over };
}

function web(id: string, verdict: ResourceCandidate["verdict"], headline: string): WorkspaceFind["candidates"][number] {
  return { ...candidate(id, verdict, headline), source: "search" };
}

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
    expect(html).toContain("Try 3:10–9:20");
    expect(html).toContain("Add it for this gap");
    expect(html).toContain("Not for me");
  });

  it("hides candidates already attached or dismissed", () => {
    const html = render(
      find({
        candidates: [
          { ...candidate("a", "closes", "Already added."), status: "attached" },
          { ...candidate("b", "closes", "Turned down."), status: "dismissed" },
          candidate("c", "partly", "Still on offer."),
        ],
      }),
    );
    expect(html).not.toContain("Already added.");
    expect(html).not.toContain("Turned down.");
    expect(html).toContain("Still on offer.");
  });

  it("is honest when nothing passed", () => {
    const html = render(find());
    expect(html).toContain(esc("Couldn’t find a good one yet. Here’s what to search for."));
    expect(html).toContain(gap.resourceCriteria);
    expect(html).toContain("backprop chain rule visual");
  });

  it("previews only the window", () => {
    const src = new URL(previewSrc(candidate("a", "closes", "")));
    expect(src.pathname).toBe("/embed/Ilg3gGewQ5U");
    expect(src.searchParams.get("start")).toBe("190");
    expect(src.searchParams.get("end")).toBe("560");
  });

  it("treats results for an earlier gap target as stale", () => {
    const html = render(find({ gapTargetHash: "deadbeef", candidates: [candidate("a", "closes", "Old news.")] }));
    expect(html).not.toContain("Old news.");
    expect(html).toContain("Look again for this");
  });

  describe("Known Videos and a fresh search", () => {
    it("shows Known Videos first in their own group, then the fresh search with its queries", () => {
      const html = render(find({ candidates: [web("w", "closes", "Found on the web."), known("k", "partly", "Known and checked.")] }));
      const knownAt = html.indexOf("From videos Broadly already knows");
      const webAt = html.indexOf("From a fresh search");
      expect(knownAt).toBeGreaterThan(-1);
      expect(html).toContain("Broadly has watched these closely before, so it tried them first. Each was checked again for this gap.");
      expect(knownAt).toBeLessThan(html.indexOf("Known and checked."));
      expect(html.indexOf("Known and checked.")).toBeLessThan(webAt);
      expect(webAt).toBeLessThan(html.indexOf("Found on the web."));
      expect(html).toContain("Searched for");
      expect(html).toContain("backprop chain rule visual");
    });

    it("marks the checked window on a bar of the whole video, and offers Jump to, only on Known Videos", () => {
      const html = render(find({ candidates: [known("k", "closes", "Known and checked."), web("w", "partly", "Found on the web.")] }));
      const count = (needle: string) => html.split(needle).length - 1;
      expect(count("3:10–9:20 of 14:00")).toBe(1);
      expect(html).toContain("Jump to 3:10");
      expect(count("Try 3:10–9:20")).toBe(1);
      expect(html.indexOf("Jump to 3:10")).toBeLessThan(html.indexOf("Try 3:10–9:20"));
    });

    it("says plainly when it didn't search the web, offers to, and never claims a search", () => {
      const html = render(find({ searchedFor: [], searchSkipped: true, candidates: [known("k1", "closes", "First known."), known("k2", "partly", "Second known.")] }));
      expect(html).toContain("No fresh search");
      expect(html).toContain(esc("Broadly didn’t search the web this time: two videos it already knew passed the check."));
      expect(html).toContain("Search the web for this gap too");
      expect(html).not.toContain("Searched for");
      expect(html).not.toContain("From a fresh search");
    });

    it("says when the learner already has the video on another outcome", () => {
      const html = render(find({ candidates: [known("k", "closes", "Known and checked.", { alreadyIn: "Build a tiny GPT" }), web("w", "partly", "Found on the web.")] }));
      expect(html.split("Already in").length - 1).toBe(1);
      expect(html).toContain("Already in “Build a tiny GPT”.");
    });

    it("speaks of the idea in a Repair Activity", () => {
      const repair = { api: "/api/repairs/rep_1/candidates", hash: "h1", resourceCriteria: "A clear take on the chain rule", noun: "idea" as const };
      const html = render(find({ gapTargetHash: "h1", searchedFor: [], searchSkipped: true, candidates: [known("k1", "closes", "First known."), known("k2", "partly", "Second known.")] }), repair);
      expect(html).toContain("Each was checked again for this idea.");
      expect(html).toContain("Search the web for this idea too");
      expect(html.replace(/<[^>]*>/g, " ")).not.toMatch(/\bgap\b/);
    });

    it("shows only the fresh search when no Known Video passed", () => {
      const html = render(find({ candidates: [web("w", "closes", "Found on the web.")] }));
      expect(html).not.toContain("From videos Broadly already knows");
      expect(html).not.toContain("No fresh search");
      expect(html).toContain("From a fresh search");
      expect(html).not.toContain("Jump to");
    });

    it("never says others liked it, recommended or trusted", () => {
      const pockets = [
        render(find({ candidates: [known("k", "closes", "Known and checked.", { alreadyIn: "Build a tiny GPT" }), web("w", "partly", "Found on the web.")] })),
        render(find({ searchedFor: [], searchSkipped: true, candidates: [known("k1", "closes", "First known."), known("k2", "partly", "Second known.")] })),
      ];
      for (const html of pockets) expect(html.replace(/<[^>]*>/g, " ")).not.toMatch(/recommend|trusted|other learners|liked/i);
    });
  });
});
