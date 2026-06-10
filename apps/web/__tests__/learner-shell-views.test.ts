import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// The interactive auth controls are client islands; stub them so the shell
// surfaces can render to static markup without pulling in the auth provider.
vi.mock("@/components/auth-controls", () => ({
  SignInButton: () =>
    createElement("button", { "data-testid": "sign-in-button" }, "Sign in with Google"),
  SignOutButton: () =>
    createElement("button", { "data-testid": "sign-out-button" }, "Sign out"),
}));

import { SignInScreen } from "@/components/sign-in-screen";
import { LearnerHeader } from "@/components/learner-header";

describe("SignInScreen", () => {
  it("renders a stable sign-in surface with an interactive sign-in island", () => {
    const html = renderToStaticMarkup(createElement(SignInScreen));

    expect(html).toContain('data-testid="sign-in-screen"');
    expect(html).toContain('data-testid="sign-in-button"');
    expect(html).toContain("Broadly Learning");
  });

  it("does not render a client session loading spinner", () => {
    const html = renderToStaticMarkup(createElement(SignInScreen));
    expect(html).not.toContain("Loading…");
  });
});

describe("LearnerHeader", () => {
  it("shows the authenticated learner's email and an interactive sign-out island", () => {
    const html = renderToStaticMarkup(
      createElement(LearnerHeader, { email: "ada@example.com" }),
    );

    expect(html).toContain("ada@example.com");
    expect(html).toContain('data-testid="sign-out-button"');
    expect(html).toContain("Broadly Learning");
  });

  it("does not render a sign-in surface in authenticated chrome", () => {
    const html = renderToStaticMarkup(
      createElement(LearnerHeader, { email: "ada@example.com" }),
    );
    expect(html).not.toContain('data-testid="sign-in-button"');
  });
});
