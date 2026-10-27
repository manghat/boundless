/**
 * Spike: does "Sign in with ChatGPT" plan usage cover what Broadly needs?
 *
 * Runs the documented open-source loopback flow (dynamic_agent_client + PKCE on
 * 127.0.0.1), then probes the Responses API with the user's plan:
 *   models, plain text, json_schema structured output, web_search, reasoning
 *   effort, and a YouTube video as input (expected to fail: video is unsupported).
 *
 *   bun spikes/siwc/probe.ts           # sign in (first run) and probe
 *   bun spikes/siwc/probe.ts --model gpt-6.1-sol
 *
 * Needs a ChatGPT Plus or Pro account. Credentials land in
 * ~/.config/broadly-siwc/ (0600) and are never printed.
 */
import { randomBytes, randomUUID, createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const AUTH = "https://auth.openai.com";
const API = "https://api.openai.com/v1";
const PORT = 1455;
const REDIRECT = `http://127.0.0.1:${PORT}/auth/callback`;
const SCOPE = "openid profile email offline_access resource.invoke chatgpt.tokens.use.direct";
const DIR = join(homedir(), ".config", "broadly-siwc");
const CREDS = join(DIR, "auth.json");
const HOST = join(DIR, "host.json");

type Creds = { clientId: string; accessToken: string; refreshToken: string; expiresAt: number; scope: string };

const b64url = (b: Buffer) => b.toString("base64url");

function save(path: string, value: unknown) {
  mkdirSync(DIR, { recursive: true, mode: 0o700 });
  writeFileSync(path, JSON.stringify(value, null, 2), { mode: 0o600 });
}

function hostId(): string {
  if (existsSync(HOST)) return JSON.parse(readFileSync(HOST, "utf8")).hostId;
  const id = `urn:uuid:${randomUUID()}`;
  save(HOST, { hostId: id });
  return id;
}

async function token(params: Record<string, string>): Promise<Creds> {
  const res = await fetch(`${AUTH}/api/accounts/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ ...params, resource: API }),
  });
  const body = (await res.json()) as Record<string, any>;
  if (!res.ok) throw new Error(`token ${res.status}: ${body.error ?? ""} ${body.error_description ?? ""}`);
  return {
    clientId: params.client_id!,
    accessToken: body.access_token,
    refreshToken: body.refresh_token,
    expiresAt: Date.now() + body.expires_in * 1000,
    scope: body.scope,
  };
}

async function signIn(): Promise<Creds> {
  const saved = existsSync(CREDS) ? (JSON.parse(readFileSync(CREDS, "utf8")) as Partial<Creds>) : {};
  const state = b64url(randomBytes(24));
  const nonce = b64url(randomBytes(24));
  const verifier = b64url(randomBytes(48));
  const challenge = b64url(createHash("sha256").update(verifier).digest());

  const url = new URL(`${AUTH}/api/accounts/authorize`);
  const q = url.searchParams;
  q.set("client_id", saved.clientId ?? "dynamic_agent_client");
  if (!saved.clientId) q.set("agent_name_hint", "Broadly (spike)");
  q.set("ext_agent_host_id", hostId());
  q.set("response_type", "code");
  q.set("redirect_uri", REDIRECT);
  q.set("scope", SCOPE);
  q.set("resource", API);
  q.set("state", state);
  q.set("nonce", nonce);
  q.set("code_challenge", challenge);
  q.set("code_challenge_method", "S256");

  const callback = Promise.withResolvers<{ code: string; clientId: string }>();
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: PORT,
    fetch(req) {
      const u = new URL(req.url);
      if (u.pathname !== "/auth/callback") return new Response("not found", { status: 404 });
      const p = u.searchParams;
      if (p.get("error")) callback.reject(new Error(`authorize: ${p.get("error")} ${p.get("error_description") ?? ""}`));
      else if (p.get("state") !== state) callback.reject(new Error("state mismatch"));
      else callback.resolve({ code: p.get("code")!, clientId: p.get("client_id") ?? saved.clientId! });
      return new Response("Signed in. You can close this tab.");
    },
  });

  console.log("Opening browser to sign in with ChatGPT…");
  Bun.spawn(["open", url.toString()]);
  try {
    const { code, clientId } = await callback.promise;
    // Keep the issued client id even if the exchange fails, so a retry reuses it.
    save(CREDS, { ...saved, clientId });
    const creds = await token({
      grant_type: "authorization_code",
      client_id: clientId,
      code,
      code_verifier: verifier,
      redirect_uri: REDIRECT,
    });
    save(CREDS, creds);
    return creds;
  } finally {
    server.stop();
  }
}

async function credentials(): Promise<Creds> {
  if (!existsSync(CREDS)) return signIn();
  const c = JSON.parse(readFileSync(CREDS, "utf8")) as Creds;
  if (!c.accessToken) return signIn();
  if (c.expiresAt - Date.now() > 60_000) return c;
  try {
    const fresh = await token({ grant_type: "refresh_token", refresh_token: c.refreshToken, client_id: c.clientId });
    save(CREDS, fresh);
    return fresh;
  } catch (err) {
    console.warn(`refresh failed (${(err as Error).message}); signing in again`);
    return signIn();
  }
}

/** One streamed Responses call. Success only on response.completed. */
async function respond(accessToken: string, body: Record<string, unknown>) {
  const res = await fetch(`${API}/responses`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, store: false, stream: true }),
  });
  if (!res.ok || !res.body) return { ok: false, detail: `${res.status} ${await res.text()}` };
  let text = "";
  let buffer = "";
  const decoder = new TextDecoder();
  for await (const chunk of res.body) {
    buffer += decoder.decode(chunk, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop()!;
    for (const raw of events) {
      const data = raw.split("\n").find((l) => l.startsWith("data: "))?.slice(6);
      if (!data || data === "[DONE]") continue;
      const e = JSON.parse(data);
      if (e.type === "response.output_text.delta") text += e.delta;
      if (e.type === "response.completed") return { ok: true, detail: text, usage: e.response?.usage };
      if (e.type === "response.failed" || e.type === "error" || e.type === "response.incomplete")
        return { ok: false, detail: JSON.stringify(e.response?.error ?? e.error ?? e.response?.incomplete_details ?? e) };
    }
  }
  return { ok: false, detail: "stream ended without response.completed" };
}

const creds = await credentials();
console.log(`granted scopes: ${creds.scope}`);

const modelsRes = await fetch(`${API}/models`, { headers: { Authorization: `Bearer ${creds.accessToken}` } });
const catalog = (await modelsRes.json()) as { models?: { slug: string; display_name: string; visibility: string }[] };
const listed = (catalog.models ?? []).filter((m) => m.visibility === "list");
console.log(`models (${modelsRes.status}): ${listed.map((m) => m.slug).join(", ") || JSON.stringify(catalog)}`);

const flag = process.argv.indexOf("--model");
const model = flag > 0 ? process.argv[flag + 1]! : listed[0]?.slug;
if (!model) throw new Error("no model available to this account");
console.log(`probing with ${model}\n`);

const probes: [string, Record<string, unknown>][] = [
  ["plain text", { input: [{ role: "user", content: "Reply with the single word: ok" }] }],
  [
    "json_schema structured output (every Broadly call but the coach)",
    {
      instructions: "Return a tiny learning plan.",
      input: [{ role: "user", content: "Plan for learning what a derivative is." }],
      text: {
        format: {
          type: "json_schema",
          name: "plan",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            required: ["goal", "steps"],
            properties: { goal: { type: "string" }, steps: { type: "array", items: { type: "string" } } },
          },
        },
      },
    },
  ],
  ["reasoning effort low", { reasoning: { effort: "low" }, input: [{ role: "user", content: "2+2? one word" }] }],
  [
    "web_search (replaces Gemini Google Search grounding in the Finder)",
    {
      tools: [{ type: "web_search" }],
      input: [{ role: "user", content: "Find one YouTube video URL explaining backpropagation. Reply with just the URL." }],
    },
  ],
  [
    "YouTube video as file input (Broadly's Understand step; docs say unsupported)",
    {
      input: [
        {
          role: "user",
          content: [
            { type: "input_file", file_url: "https://www.youtube.com/watch?v=aircAruvnKk" },
            { type: "input_text", text: "What is on screen at 1:00?" },
          ],
        },
      ],
    },
  ],
];

for (const [name, body] of probes) {
  const r = await respond(creds.accessToken, { model, ...body });
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${name}\n      ${r.detail.slice(0, 400).replace(/\n/g, " ")}\n`);
}
