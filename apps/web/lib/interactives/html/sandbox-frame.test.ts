import { describe, expect, it } from "vitest";
import { greetFrame } from "./sandbox-frame";

const frame = () => {
  const posted: unknown[] = [];
  return { posted, postMessage: (m: unknown, target: string) => void posted.push([m, target]) };
};

describe("greeting a generated-HTML frame", () => {
  it("asks a srcdoc frame for its height", () => {
    const w = frame();
    greetFrame(w, { kind: "srcdoc" }, "<html></html>");
    expect(w.posted).toEqual([["ping", "*"]]);
  });

  it("sends the sandbox origin's host page the document as well, so a host that said ready before hydration still gets it", () => {
    const w = frame();
    greetFrame(w, { kind: "origin", origin: "https://sandbox.example" }, "<html></html>");
    expect(w.posted).toContainEqual([{ t: "doc", html: "<html></html>" }, "*"]);
  });

  it("does nothing without a frame", () => {
    expect(() => greetFrame(null, { kind: "srcdoc" }, "")).not.toThrow();
  });
});
