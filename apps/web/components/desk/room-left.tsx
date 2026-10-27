/**
 * The Desk's quiet allowance line: the room left today, in words and in
 * teaching sessions (never calls or dollars). The owner isn't capped, so they
 * see their recent system-wide spend alerts here instead, if any.
 */
export function RoomLeft({ words, ownerAlerts }: { words: string | null; ownerAlerts: { id: string; message: string }[] }) {
  if (words) return <p className="mt-2 text-small text-ink-soft">{words}.</p>;
  if (ownerAlerts.length === 0) return null;
  return (
    <ul className="mt-2 space-y-1 text-small text-ink-soft" aria-label="Owner alerts">
      {ownerAlerts.map((a) => (
        <li key={a.id}>{a.message}</li>
      ))}
    </ul>
  );
}
