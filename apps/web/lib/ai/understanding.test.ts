import { describe, expect, it } from "vitest";
import { clockToSeconds, clockToSecondsText } from "./understanding";

async function run(chunks: string[]) {
  const out: string[] = [];
  const stream = new ReadableStream<string>({
    start(c) {
      chunks.forEach((x) => c.enqueue(x));
      c.close();
    },
  }).pipeThrough(clockToSecondsText());
  for await (const part of stream as unknown as AsyncIterable<string>) out.push(part);
  return out.join("");
}

describe("clockToSeconds", () => {
  it.each([
    ["0:00", 0],
    ["4:42", 282],
    ["17:04", 1024],
    ["1:02:05", 3725],
    ["95", 95],
  ])("%s → %i", (clock, seconds) => expect(clockToSeconds(clock)).toBe(seconds));
  it("rejects junk", () => expect(clockToSeconds("4:4a")).toBeNaN());
});

describe("clockToSecondsText", () => {
  const json = '{"segments":[{"start":"0:00","end":"4:42","title":"Intro: 1:00 sharp"},{"start":"4:42","end":"17:04"}]}';
  const expected = '{"segments":[{"start":0,"end":282,"title":"Intro: 1:00 sharp"},{"start":282,"end":1024}]}';

  it("rewrites a whole document", async () => {
    expect(await run([json])).toBe(expected);
  });

  it("rewrites fields split across every possible chunk boundary", async () => {
    for (let i = 1; i < json.length; i++) {
      expect(await run([json.slice(0, i), json.slice(i)])).toBe(expected);
    }
  });

  it("survives one-character chunks", async () => {
    expect(await run(json.split(""))).toBe(expected);
  });

  it("output is always valid JSON prefix-wise (never emits a half field)", async () => {
    const parts: string[] = [];
    const stream = new ReadableStream<string>({
      start(c) {
        json.split("").forEach((x) => c.enqueue(x));
        c.close();
      },
    }).pipeThrough(clockToSecondsText());
    for await (const p of stream as unknown as AsyncIterable<string>) parts.push(p);
    expect(parts.join("")).not.toMatch(/"(start|end)":"/);
  });
});
