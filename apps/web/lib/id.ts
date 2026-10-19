/** Short, URL-friendly, sortable-enough ids: `out_k3f9…` */
export function newId(prefix: string): string {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  const body = Array.from(bytes, (b) => "abcdefghijkmnopqrstuvwxyz23456789"[b % 33]).join("");
  return `${prefix}_${body}`;
}
