/**
 * Stable, deterministic ID for a (label, bloomLevel) pair. Produced
 * identically on client (browser) and server (Node/Edge) so the API can
 * verify and the projection key stays stable across reloads.
 *
 * Implementation: two independent FNV-1a 32-bit hashes (offset basis
 * differs between the two) concatenated into 16 hex chars. Not
 * cryptographic — purely a collision-resistant identifier. BigInt is
 * deliberately avoided so the web app's TS target stays portable.
 */
export function deriveOutcomeId(label: string, bloomLevel: string): string {
  const source = `${label}\n${bloomLevel}`;
  const encoder =
    typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
  const bytes = encoder
    ? encoder.encode(source)
    : new Uint8Array(Array.from(source, (c) => c.charCodeAt(0) & 0xff));

  const a = fnv1a32(bytes, 0x811c9dc5);
  const b = fnv1a32(bytes, 0xdeadbeef);
  return (
    a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0")
  );
}

function fnv1a32(bytes: Uint8Array, offsetBasis: number): number {
  let hash = offsetBasis >>> 0;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i]!;
    // 32-bit FNV prime multiplication via Math.imul to stay within 32 bits.
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}
