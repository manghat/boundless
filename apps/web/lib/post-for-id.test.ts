import { afterEach, describe, expect, it, vi } from "vitest";
import { postForId } from "./post-for-id";

const reply = (status: number, body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status }));

afterEach(() => vi.unstubAllGlobals());

describe("postForId", () => {
  it("posts the body as JSON and hands back the new id", async () => {
    const fetch = reply(200, { id: "prc_1" });
    vi.stubGlobal("fetch", fetch);
    expect(await postForId("/api/x", { from: "due" })).toEqual({ id: "prc_1" });
    expect(fetch).toHaveBeenCalledWith("/api/x", { method: "POST", headers: { "content-type": "application/json" }, body: '{"from":"due"}' });
  });

  it("hands back the server's own words when it refuses", async () => {
    vi.stubGlobal("fetch", reply(429, { error: "You've used today's room." }));
    expect(await postForId("/api/x", {})).toEqual({ error: "You've used today's room." });
  });

  it("says something went sideways when the network or the reply fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("offline"))));
    expect(await postForId("/api/x", {})).toEqual({ error: "Something went sideways on our side. Try again in a moment." });
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html>", { status: 500 })));
    expect(await postForId("/api/x", {})).toEqual({ error: "Something went sideways on our side. Try again in a moment." });
  });
});
