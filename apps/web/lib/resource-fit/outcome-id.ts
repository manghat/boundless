/**
 * Stable, deterministic ID for a (label, bloomLevel) pair. Produced
 * identically on client (browser) and server (Node/Edge) so the API can
 * verify and the projection key stays stable across reloads.
 *
 * Uses a synchronous FNV-1a 64-bit hash over UTF-8 bytes, then encodes
 * to a 16-char zero-padded hex string. Not cryptographic — purely a
 * collision-resistant identifier.
 */
export function deriveOutcomeId(label: string, bloomLevel: string): string {
  const source = `${label}\n${bloomLevel}`;
  const encoder =
    typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
  const bytes = encoder
    ? encoder.encode(source)
    : new Uint8Array(Array.from(source, (c) => c.charCodeAt(0) & 0xff));

  // FNV-1a 64-bit (offset basis & prime per the spec).
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  const mask = 0xffffffffffffffffn;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= BigInt(bytes[i]!);
    hash = (hash * prime) & mask;
  }
  return hash.toString(16).padStart(16, "0");
}
