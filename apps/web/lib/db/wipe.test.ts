import { describe, expect, it, vi } from "vitest";
import { runWipe, type WipeDeps } from "./wipe";

const URL_ = "postgres://owner:secret@ep-quiet-fog-123456.us-east-2.aws.neon.tech/neondb?sslmode=require";
const HOST = "ep-quiet-fog-123456.us-east-2.aws.neon.tech";

function fakes(over: Partial<WipeDeps> = {}) {
  const deps: WipeDeps = {
    argv: ["--wipe"],
    stdinIsTTY: true,
    databaseUrl: URL_,
    countRows: vi.fn(async () => [
      { table: "user", rows: 1 },
      { table: "session", rows: 2 },
      { table: "outcomes", rows: 7 },
      { table: "ai_usage", rows: 40 },
    ]),
    ask: vi.fn(async () => HOST),
    wipe: vi.fn(async () => {}),
    log: () => {},
    ...over,
  };
  return deps;
}

describe("the wipe guard", () => {
  it("refuses without --wipe, before asking or touching the database", async () => {
    const deps = fakes({ argv: [] });
    const result = await runWipe(deps);
    expect(result.wiped).toBe(false);
    expect(deps.countRows).not.toHaveBeenCalled();
    expect(deps.ask).not.toHaveBeenCalled();
    expect(deps.wipe).not.toHaveBeenCalled();
  });

  it("refuses when stdin isn't a terminal, even with --wipe", async () => {
    const deps = fakes({ stdinIsTTY: false });
    const result = await runWipe(deps);
    expect(result.wiped).toBe(false);
    expect(deps.ask).not.toHaveBeenCalled();
    expect(deps.wipe).not.toHaveBeenCalled();
  });

  it("refuses when no database is named", async () => {
    const deps = fakes({ databaseUrl: undefined });
    expect((await runWipe(deps)).wiped).toBe(false);
    expect(deps.wipe).not.toHaveBeenCalled();
  });

  it.each([
    ["a wrong host", "ep-other-999.us-east-2.aws.neon.tech"],
    ["a partial host", "ep-quiet-fog-123456"],
    ["the host in other case", HOST.toUpperCase()],
    ["yes", "yes"],
    ["nothing", ""],
  ])("refuses on %s", async (_name, typed) => {
    const deps = fakes({ ask: vi.fn(async () => typed) });
    const result = await runWipe(deps);
    expect(result.wiped).toBe(false);
    expect(deps.ask).toHaveBeenCalled();
    expect(deps.wipe).not.toHaveBeenCalled();
  });

  it("prints the host and row counts per table before asking", async () => {
    const lines: string[] = [];
    const deps = fakes({
      log: (l) => lines.push(l),
      ask: vi.fn(async () => {
        lines.push("<asked>");
        return "no";
      }),
    });
    await runWipe(deps);
    const asked = lines.indexOf("<asked>");
    const before = lines.slice(0, asked).join("\n");
    expect(before).toContain(HOST);
    expect(before).toMatch(/outcomes\D+7/);
    expect(before).toMatch(/ai_usage\D+40/);
  });

  it("goes ahead only with --wipe and the host typed exactly", async () => {
    const deps = fakes({ ask: vi.fn(async () => `${HOST}\n`) });
    const result = await runWipe(deps);
    expect(result.wiped).toBe(true);
    expect(deps.wipe).toHaveBeenCalledTimes(1);
  });
});
