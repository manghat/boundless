/**
 * PROTOTYPE (throwaway). Mints a Gemini ephemeral token for
 * gemini-3.5-transcribe-live so the browser can open the socket directly
 * (see the #165 spike on #155, reused for #156). Dev only. The API key never leaves the server.
 */
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const key = process.env.GEMINI_API_KEY ?? process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!key) return Response.json({ error: "no key" }, { status: 500 });

  const { vocab = [] } = (await req.json().catch(() => ({}))) as { vocab?: string[] };
  const setup = {
    model: "models/gemini-3.5-transcribe-live",
    inputAudioTranscription: { mode: "VERBATIM", customVocabulary: vocab.slice(0, 100) },
  };
  const now = Date.now();
  const res = await fetch(`https://generativelanguage.googleapis.com/v1alpha/auth_tokens?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      uses: 1,
      expireTime: new Date(now + 10 * 60e3).toISOString(),
      newSessionExpireTime: new Date(now + 60e3).toISOString(),
      bidiGenerateContentSetup: setup,
    }),
  });
  if (!res.ok) return Response.json({ error: "mint failed", status: res.status }, { status: 502 });
  const data = await res.json();
  return Response.json({
    token: data.name,
    url: "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained",
    setup,
  });
}
