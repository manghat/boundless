"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { ImportError, importResource } from "./import-resource";
import { thumbnailFor } from "./format";

type Sample = { id: string; title: string; creator: string; length: string; why: string };

/** Curated picks: each shows off something different about how Broadly reads. */
const SAMPLES: Sample[] = [
  {
    id: "aircAruvnKk",
    title: "But what is a neural network?",
    creator: "3Blue1Brown",
    length: "19 min",
    why: "The explanation lives in the animations — a good test of seeing what’s on screen.",
  },
  {
    id: "zjkBMFhNj_g",
    title: "Intro to Large Language Models",
    creator: "Andrej Karpathy",
    length: "1 hr",
    why: "Wide-ranging and dense. Expect to be told which stretches are worth your time.",
  },
  {
    id: "spUNpyF58BY",
    title: "But what is the Fourier Transform?",
    creator: "3Blue1Brown",
    length: "21 min",
    why: "Pure visual intuition, with an honest gap or two before the maths.",
  },
  {
    id: "RGOj5yH7evk",
    title: "Git and GitHub for Beginners",
    creator: "freeCodeCamp.org",
    length: "1 hr",
    why: "Hands-on and screen-heavy — watch the demonstrations get marked on the timeline.",
  },
];

export function SampleVideos() {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function open(sample: Sample) {
    if (busyId) return;
    setBusyId(sample.id);
    setError(null);
    try {
      const resource = await importResource(`https://www.youtube.com/watch?v=${sample.id}`);
      router.push(`/read/${resource.id}`);
    } catch (err) {
      setBusyId(null);
      setError(err instanceof ImportError ? err.message : "That one wouldn’t open. Try another, or paste your own.");
    }
  }

  return (
    <div>
      <ul
        className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden"
        aria-label="Example videos to try"
      >
        {SAMPLES.map((s, i) => {
          const busy = busyId === s.id;
          return (
            <li key={s.id} className="w-[17rem] shrink-0 snap-start sm:w-auto" style={{ animation: "var(--animate-rise)", animationDelay: `${160 + i * 70}ms` }}>
              <button
                type="button"
                onClick={() => open(s)}
                disabled={busyId !== null}
                aria-label={`Try ${s.title} by ${s.creator}`}
                className={cn(
                  "group flex w-full flex-col gap-3 rounded-2xl text-left",
                  "transition-opacity duration-300 disabled:cursor-wait",
                  busyId && !busy && "opacity-45",
                )}
              >
                <span className="relative block aspect-video overflow-hidden rounded-xl bg-paper-deep ring-1 ring-rule-soft transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-0.5 group-hover:shadow-[var(--shadow-float)] group-focus-visible:-translate-y-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbnailFor(s.id)}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
                  />
                  <span className="absolute right-2 bottom-2 rounded-md bg-ink/80 px-1.5 py-0.5 font-mono text-[0.6875rem] text-paper backdrop-blur-sm">
                    {s.length}
                  </span>
                  {busy && (
                    <span className="absolute inset-0 grid place-items-center bg-paper/70 backdrop-blur-[2px]">
                      <span className="inline-flex items-center gap-2 rounded-full bg-paper-raised px-3 py-1.5 text-[0.8125rem] font-medium shadow-[var(--shadow-lift)]">
                        <Loader2 className="size-3.5 animate-spin" aria-hidden /> Opening…
                      </span>
                    </span>
                  )}
                </span>
                <span className="block">
                  <span className="display block text-[1.0625rem] leading-snug font-medium group-hover:text-living">{s.title}</span>
                  <span className="eyebrow mt-1 block normal-case tracking-[0.04em]">{s.creator}</span>
                  <span className="mt-2 block text-[0.8125rem] leading-relaxed text-ink-soft">{s.why}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {error && (
        <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-danger">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
