"use client";
/**
 * A Fact's Grounding, one quiet tap away, and a stop's go-deeper page. Never a
 * footnote or a number. Field Notes (#281) shows a Fact's Grounding with the
 * same `WhereThisComesFrom`.
 */
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Loader2 } from "lucide-react";
import type { GroundingView } from "@/lib/learning/grounding";
import { domainOf } from "@/lib/learning/grounding";
import type { Grounding } from "@/lib/learning/schemas";
import { parseYouTubeId } from "@/lib/learning/youtube";

function PageLink({ page }: { page: { title: string; domain: string; url: string } }) {
  return (
    <a href={page.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-small text-ink-soft underline underline-offset-2 hover:text-ink">
      {page.title} <span className="text-ink-faint">· {page.domain}</span> <ArrowUpRight className="size-3 shrink-0" aria-hidden />
    </a>
  );
}

/** What the tap opens: the page, with its domain and link, or Broadly's own knowledge. */
export function GroundingDetail({ view }: { view: GroundingView }) {
  return <p className="mt-1">{view.kind === "page" ? <PageLink page={view} /> : <span className="text-small text-ink-soft">From Broadly&apos;s own knowledge</span>}</p>;
}

/** A quiet text button that opens inline. Nothing at all for a Fact planned before Grounding. */
export function WhereThisComesFrom({ view, className = "mt-1" }: { view: GroundingView | null; className?: string }) {
  const [open, setOpen] = useState(false);
  if (!view) return null;
  return (
    <div className={className}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="text-caption text-ink-faint underline-offset-2 hover:text-ink hover:underline">
        Where this comes from
      </button>
      {open && <GroundingDetail view={view} />}
    </div>
  );
}

type Added = { added: true } | { added: false; candidateId: string; headline: string; checked: boolean };

/** Add a go-deeper video: the candidate check runs on the tap. If it says the video doesn't help, that's said plainly, and it can still be added. */
function AddVideo({ untangleId, stopKey, outcomeHref }: { untangleId: string; stopKey: string; outcomeHref: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Added | null>(null);
  const post = async (url: string, body: unknown): Promise<Record<string, unknown> | null> => {
    setBusy(true);
    setError(null);
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as (Record<string, unknown> & { error?: string }) | null;
    setBusy(false);
    if (!res?.ok || !data) {
      setError(data?.error ?? "That didn't go through. Try again in a moment.");
      return null;
    }
    return data;
  };
  const add = async () => {
    const data = await post(`/api/untangles/${untangleId}/go-deeper`, { stopKey });
    if (data) setResult(data.added ? { added: true } : { added: false, candidateId: data.candidateId as string, headline: data.headline as string, checked: data.checked as boolean });
  };
  const addAnyway = async (candidateId: string) => {
    if (await post(`/api/candidates/${candidateId}/attach`, {})) setResult({ added: true });
  };
  if (result?.added)
    return (
      <p className="mt-1 text-small text-ink-soft">
        Added.{" "}
        <Link href={outcomeHref} className="text-ink underline underline-offset-2">
          It&apos;s on your outcome
        </Link>
        .
      </p>
    );
  return (
    <div className="mt-1 space-y-1">
      {result && <p className="text-small text-ink-soft">{result.checked ? `This one doesn't help much here: ${result.headline}` : result.headline}</p>}
      <button
        type="button"
        disabled={busy}
        onClick={() => (result ? addAnyway(result.candidateId) : add())}
        className="inline-flex items-center gap-1 text-small font-medium text-living underline-offset-4 hover:underline disabled:opacity-60"
      >
        {busy && <Loader2 className="size-3 animate-spin" aria-hidden />}
        {result ? "Add it anyway" : "Add to this outcome"}
      </button>
      {error && (
        <p role="alert" className="text-small text-ink-soft">
          {error}
        </p>
      )}
    </div>
  );
}

/** Go deeper, once at the end of a stop: a video offers Add to this outcome, any other page is a plain Worth reading link. */
export function GoDeeper({ page, untangleId, stopKey, outcomeHref }: { page: Grounding; untangleId: string; stopKey: string; outcomeHref: string }) {
  const video = parseYouTubeId(page.url);
  return (
    <div className="text-small">
      <p className="eyebrow">{video ? "Go deeper" : "Worth reading"}</p>
      <PageLink page={{ ...page, domain: domainOf(page.url) }} />
      {video && <AddVideo untangleId={untangleId} stopKey={stopKey} outcomeHref={outcomeHref} />}
    </div>
  );
}
