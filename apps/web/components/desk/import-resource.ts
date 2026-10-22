/** Client-side wrapper around POST /api/resources with human-friendly failures. */

export class ImportError extends Error {
  constructor(
    message: string,
    readonly reason?: string,
  ) {
    super(message);
  }
}

export async function importResource(url: string): Promise<{ id: string }> {
  let res: Response;
  try {
    res = await fetch("/api/resources", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url }),
    });
  } catch {
    throw new ImportError("We couldn't reach Broadly. Check your connection and try again.");
  }
  const data = (await res.json().catch(() => null)) as { resource?: { id: string }; error?: string; reason?: string } | null;
  if (!res.ok || !data?.resource) {
    throw new ImportError(data?.error ?? "We couldn't open that one. Try again in a moment.", data?.reason);
  }
  return data.resource;
}
