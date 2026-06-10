import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  routeRecoveryContent,
  RouteRecovery,
} from "@/components/route-recovery";

const developerJargon = [/log/i, /stack trace/i, /console/i, /exception/i];

describe("routeRecoveryContent", () => {
  it("describes an unexpected error in learner-friendly language", () => {
    const content = routeRecoveryContent("error");
    expect(content.title).toBeTruthy();
    expect(content.description).toBeTruthy();
    expect(content.actionLabel).toBeTruthy();
    for (const pattern of developerJargon) {
      expect(content.title + " " + content.description).not.toMatch(pattern);
    }
  });

  it("describes missing private data without exposing developer internals", () => {
    const content = routeRecoveryContent("not-found");
    expect(content.title).toBeTruthy();
    expect(content.description).toBeTruthy();
    for (const pattern of developerJargon) {
      expect(content.title + " " + content.description).not.toMatch(pattern);
    }
  });
});

describe("RouteRecovery", () => {
  it("renders a retry action for unexpected errors", () => {
    const html = renderToStaticMarkup(
      createElement(RouteRecovery, { kind: "error", onRetry: () => {} }),
    );
    expect(html).toContain('data-testid="route-recovery"');
    expect(html).toContain('data-testid="route-recovery-retry"');
    expect(html).toContain(routeRecoveryContent("error").title);
  });

  it("renders a return-home path for missing data without a retry button", () => {
    const html = renderToStaticMarkup(
      createElement(RouteRecovery, { kind: "not-found" }),
    );
    expect(html).toContain('data-testid="route-recovery"');
    expect(html).toContain('data-testid="route-recovery-home"');
    expect(html).toContain('href="/"');
    expect(html).not.toContain('data-testid="route-recovery-retry"');
  });
});
