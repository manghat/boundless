import Link from "next/link";

export type OwnerAlert = { id: string; kind: string; message: string };

/** Where an owner alert leads, when it leads anywhere. */
const ALERT_HREF: Record<string, string> = { "common-ground": "/owner/common-ground" };

/**
 * The Desk's quiet allowance line: the room left today, in words and in
 * teaching sessions (never calls or dollars). The owner isn't capped, so they
 * see their recent system-wide alerts here instead, if any; a Common Ground
 * alert links to its review page.
 */
export function RoomLeft({ words, ownerAlerts }: { words: string | null; ownerAlerts: OwnerAlert[] }) {
  if (words) return <p className="mt-2 text-small text-ink-soft">{words}.</p>;
  if (ownerAlerts.length === 0) return null;
  return (
    <ul className="mt-2 space-y-1 text-small text-ink-soft" aria-label="Owner alerts">
      {ownerAlerts.map((a) => {
        const href = ALERT_HREF[a.kind];
        return (
          <li key={a.id}>
            {href ? (
              <Link href={href} className="underline decoration-living/40 underline-offset-2 hover:text-ink hover:decoration-living">
                {a.message}
              </Link>
            ) : (
              a.message
            )}
          </li>
        );
      })}
    </ul>
  );
}
