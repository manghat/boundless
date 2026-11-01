/**
 * The operator flag for the generated-HTML fallback (#243):
 * `BROADLY_INTERACTIVES_HTML=off|fallback`, default `off`. Nothing is set per
 * learner. Production refuses `fallback` unless `BROADLY_SANDBOX_ORIGIN` names
 * a separate https origin to run the documents on; dev and preview may use a
 * `srcdoc` frame. A refusal turns the fallback off and says why, so the words
 * never depend on it. Pure: pass the env.
 */

type Env = Record<string, string | undefined>;

/** Where a learner's frame runs the document: inline, or on the separate sandbox origin. */
export type SandboxFrameTarget = { kind: "srcdoc" } | { kind: "origin"; origin: string };

export type HtmlInteractivesMode =
  | { mode: "off"; /** Set when the env asked for `fallback` (or something unknown) and was refused. */ refused?: string }
  | { mode: "fallback"; frame: SandboxFrameTarget };

/** Vercel production, or a production build anywhere outside Vercel. Preview deployments are not production. */
function isProduction(env: Env): boolean {
  if (env.VERCEL_ENV) return env.VERCEL_ENV === "production";
  return env.NODE_ENV === "production";
}

function originOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.origin : null;
  } catch {
    return null;
  }
}

export function htmlInteractivesMode(env: Env = process.env): HtmlInteractivesMode {
  const value = (env.BROADLY_INTERACTIVES_HTML ?? "").trim().toLowerCase();
  if (value === "" || value === "off") return { mode: "off" };
  if (value !== "fallback") return { mode: "off", refused: `BROADLY_INTERACTIVES_HTML="${value}" is not off or fallback` };

  const production = isProduction(env);
  const raw = env.BROADLY_SANDBOX_ORIGIN?.trim();
  if (!raw) {
    return production
      ? { mode: "off", refused: "fallback needs a separate sandbox origin in production: set BROADLY_SANDBOX_ORIGIN" }
      : { mode: "fallback", frame: { kind: "srcdoc" } };
  }
  const origin = originOf(raw);
  if (!origin) return { mode: "off", refused: `BROADLY_SANDBOX_ORIGIN="${raw}" is not an http(s) URL` };
  if (production && !origin.startsWith("https:")) return { mode: "off", refused: "BROADLY_SANDBOX_ORIGIN must be https in production" };
  if (origin === originOf(env.BETTER_AUTH_URL)) {
    return { mode: "off", refused: "BROADLY_SANDBOX_ORIGIN must be a different origin from the app's own" };
  }
  return { mode: "fallback", frame: { kind: "origin", origin } };
}
