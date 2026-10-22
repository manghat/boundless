"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { ImportError, importResource } from "./import-resource";
import { GUEST_UNPROCESSED_MESSAGE } from "@/lib/learning/allowance";
import { thumbnailFor } from "./format";
import { SAMPLES, type Sample } from "./samples";
import { SignInNudge } from "./sign-in-nudge";

/**
 * `lockedIds` are the samples a guest can't open yet (nobody has processed
 * them): shown dimmed, and clicking offers Google sign-in instead of importing.
 */
export function SampleVideos({ compact = false, lockedIds = [] }: { compact?: boolean; lockedIds?: string[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nudge, setNudge] = useState(false);

  async function open(sample: Sample) {
    if (busyId) return;
    setNudge(false);
    if (lockedIds.includes(sample.id)) {
      setError(null);
      setNudge(true);
      return;
    }
    setBusyId(sample.id);
    setError(null);
    try {
      const resource = await importResource(`https://www.youtube.com/watch?v=${sample.id}`);
      router.push(`/read/${resource.id}`);
    } catch (err) {
      setBusyId(null);
      if (err instanceof ImportError && err.reason === "guest-unprocessed") return setNudge(true);
      setError(err instanceof ImportError ? err.message : "That one wouldn’t open. Try another, or paste your own.");
    }
  }

  if (compact) {
    return (
      <div>
        <ul aria-label="Example videos to try">
          {SAMPLES.map((s) => {
            const busy = busyId === s.id;
            const locked = lockedIds.includes(s.id);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => open(s)}
                  disabled={busyId !== null}
                  aria-label={`Try ${s.title} by ${s.creator}`}
                  title={s.why}
                  className={cn(
                    "group flex w-full items-center gap-3 border-b border-rule-soft py-2.5 text-left transition-[opacity,background] duration-200 hover:bg-paper-sunk/50 disabled:cursor-wait",
                    busyId && !busy && "opacity-45",
                    locked && "opacity-60",
                  )}
                >
                  <span className="relative block aspect-video w-16 shrink-0 overflow-hidden rounded-md bg-paper-deep ring-1 ring-rule-soft">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={thumbnailFor(s.id)} alt="" loading="lazy" className={cn("size-full object-cover", locked && "opacity-40 grayscale")} />
                    {busy && (
                      <span className="absolute inset-0 grid place-items-center bg-paper/70">
                        <Loader2 className="size-3.5 animate-spin" aria-hidden />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 text-ui font-medium leading-snug group-hover:text-living">{s.title}</span>
                    <span className="block text-caption text-ink-faint">
                      {s.creator} · {s.length}
                    </span>
                    {locked && (
                      <span className="mt-0.5 inline-flex items-center gap-1 text-caption font-medium text-ink-soft">
                        <Lock className="size-3" aria-hidden /> Sign in to open
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {nudge && <SignInNudge message={GUEST_UNPROCESSED_MESSAGE} />}
        {error && (
          <p role="alert" className="mt-2 text-small text-danger">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <ul
        className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden"
        aria-label="Example videos to try"
      >
        {SAMPLES.map((s, i) => {
          const busy = busyId === s.id;
          const locked = lockedIds.includes(s.id);
          return (
            <li key={s.id} className="w-[13.5rem] shrink-0 snap-start sm:w-auto" style={{ animation: "var(--animate-rise)", animationDelay: `${160 + i * 70}ms` }}>
              <button
                type="button"
                onClick={() => open(s)}
                disabled={busyId !== null}
                aria-label={`Try ${s.title} by ${s.creator}`}
                className={cn(
                  "group flex w-full flex-col gap-2 rounded-lg text-left",
                  "transition-opacity duration-300 disabled:cursor-wait",
                  busyId && !busy && "opacity-45",
                )}
              >
                <span className="relative block aspect-video overflow-hidden rounded-lg bg-paper-deep ring-1 ring-rule-soft transition-[box-shadow] duration-300 group-hover:shadow-[var(--shadow-lift)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbnailFor(s.id)}
                    alt=""
                    loading="lazy"
                    className={cn(
                      "size-full object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]",
                      locked && "opacity-40 grayscale",
                    )}
                  />
                  <span className="absolute right-1.5 bottom-1.5 rounded bg-ink/80 px-1 py-px font-mono text-label text-paper">
                    {s.length}
                  </span>
                  {locked && (
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-paper-raised px-2.5 py-1 text-small font-medium shadow-[var(--shadow-lift)]">
                        <Lock className="size-3.5" aria-hidden /> Sign in to open
                      </span>
                    </span>
                  )}
                  {busy && (
                    <span className="absolute inset-0 grid place-items-center bg-paper/70 backdrop-blur-[2px]">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-paper-raised px-2.5 py-1 text-small font-medium shadow-[var(--shadow-lift)]">
                        <Loader2 className="size-3.5 animate-spin" aria-hidden /> Opening…
                      </span>
                    </span>
                  )}
                </span>
                <span className="block">
                  <span className="block text-ui leading-snug font-medium transition-colors group-hover:text-living">{s.title}</span>
                  <span className="mt-0.5 block text-small text-ink-faint">{s.creator}</span>
                  <span className="mt-1 line-clamp-2 text-small leading-snug text-ink-soft">{locked ? "Broadly hasn’t watched this one yet. Sign in with Google and it’ll watch it for you." : s.why}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {nudge && <SignInNudge message={GUEST_UNPROCESSED_MESSAGE} />}
      {error && (
        <p role="alert" className="mt-3 flex items-start gap-2 text-ui text-danger">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
