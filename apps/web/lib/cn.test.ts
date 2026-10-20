import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("keeps a named type step next to a text colour", () => {
    expect(cn("text-ui text-ink-faint")).toBe("text-ui text-ink-faint");
    expect(cn("text-display-lg", "text-ink")).toBe("text-display-lg text-ink");
  });

  it("lets a later type step win over an earlier one", () => {
    expect(cn("text-small", "text-ui")).toBe("text-ui");
  });
});
