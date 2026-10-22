"use client";
/**
 * PROTOTYPE — throwaway (Wayfinder ticket #132). Never merge to master.
 * Question: should guests see sample videos nobody has processed yet?
 * Three variants of the guest's "Try one" area on the real desk, switched
 * with `?variant=A|B|C`. Read-only: clicks only report what would happen.
 */
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { SectionHead } from "@/components/ui/section-head";
import { thumbnailFor } from "./format";
import type { Sample } from "./sample-videos";

export type LibraryVideo = { id: string; title: string; author: string | null; length: string | null };
type Props = { samples: Sample[]; readyIds: string[]; library: LibraryVideo[] };

const VARIANTS = [
  { key: "A", name: "All four, locked marked" },
  { key: "B", name: "Only ready samples" },
  { key: "C", name: "Ready-to-explore shelf" },
] as const;

function Thumb({ id, length, dim }: { id: string; length?: string | null; dim?: boolean }) {
  return (
    <span className="relative block aspect-video overflow-hidden rounded-lg bg-paper-deep ring-1 ring-rule-soft">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={thumbnailFor(id)} alt="" className={cn("size-full object-cover", dim && "opacity-40 grayscale")} />
      {length && <span className="absolute right-1.5 bottom-1.5 rounded bg-ink/80 px-1 py-px font-mono text-label text-paper">{length}</span>}
    </span>
  );
}

function Outcome({ text }: { text: string | null }) {
  return text ? <p className="mt-4 text-small text-ink-soft">Prototype: {text}</p> : null;
}

/** A: every curated sample stays; unprocessed ones are visibly locked behind sign-in. */
function VariantA({ samples, readyIds }: Props) {
  const [said, setSaid] = useState<string | null>(null);
  return (
    <section>
      <SectionHead label="Try one" title="No link handy? Start with one of these." className="mb-4" />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {samples.map((s) => {
          const ready = readyIds.includes(s.id);
          return (
            <li key={s.id}>
              <button
                type="button"
                className="group flex w-full flex-col gap-2 text-left"
                onClick={() => setSaid(ready ? `opens “${s.title}” instantly (reused understanding).` : `shows the sign-in nudge for “${s.title}”.`)}
              >
                <span className="relative">
                  <Thumb id={s.id} length={s.length} dim={!ready} />
                  {!ready && (
                    <span className="absolute inset-0 grid place-items-center">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-paper-raised px-2.5 py-1 text-small font-medium shadow-[var(--shadow-lift)]">
                        <Lock className="size-3.5" aria-hidden /> Sign in to open
                      </span>
                    </span>
                  )}
                </span>
                <span className={cn("block text-ui leading-snug font-medium", ready && "group-hover:text-living")}>{s.title}</span>
                <span className="block text-small text-ink-faint">{s.creator}</span>
                <span className="line-clamp-2 text-small leading-snug text-ink-soft">
                  {ready ? s.why : "Broadly hasn’t watched this one yet. Sign in with Google and it’ll watch it for you."}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Outcome text={said} />
    </section>
  );
}

/** B: guests only ever see what works; the curated set quietly shrinks. */
function VariantB({ samples, readyIds }: Props) {
  const [said, setSaid] = useState<string | null>(null);
  const ready = samples.filter((s) => readyIds.includes(s.id));
  return (
    <section>
      <SectionHead label="Try one" title="No link handy? Start with one of these." className="mb-4" />
      <ul className={cn("grid gap-3 sm:grid-cols-2", ready.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
        {ready.map((s) => (
          <li key={s.id}>
            <button type="button" className="group flex w-full flex-col gap-2 text-left" onClick={() => setSaid(`opens “${s.title}” instantly.`)}>
              <Thumb id={s.id} length={s.length} />
              <span className="block text-ui leading-snug font-medium group-hover:text-living">{s.title}</span>
              <span className="block text-small text-ink-faint">{s.creator}</span>
              <span className="line-clamp-2 text-small leading-snug text-ink-soft">{s.why}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-small text-ink-faint">({samples.length - ready.length} unprocessed sample hidden from guests)</p>
      <Outcome text={said} />
    </section>
  );
}

/** C: drop "samples" for guests — show the whole ready library as a shelf, curated picks first, plus one honest line about signing in. */
function VariantC({ samples, readyIds, library }: Props) {
  const [said, setSaid] = useState<string | null>(null);
  const curated = samples.filter((s) => readyIds.includes(s.id)).map((s) => s.id);
  const ordered = [...library].sort((a, b) => Number(curated.includes(b.id)) - Number(curated.includes(a.id)));
  return (
    <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div>
        <SectionHead label="Ready to explore" title="Broadly has already watched these — open any one instantly." className="mb-2" />
        <ul>
          {ordered.map((v) => (
            <li key={v.id}>
              <button
                type="button"
                className="group flex w-full items-center gap-3 border-b border-rule-soft py-2.5 text-left hover:bg-paper-sunk/50"
                onClick={() => setSaid(`opens “${v.title}” instantly.`)}
              >
                <span className="w-24 shrink-0">
                  <Thumb id={v.id} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-1 text-ui font-medium group-hover:text-living">{v.title}</span>
                  <span className="block text-caption text-ink-faint">
                    {[v.author, v.length].filter(Boolean).join(" · ")}
                    {curated.includes(v.id) && " · a favourite"}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Outcome text={said} />
      </div>
      <aside className="self-start border-t border-rule pt-4">
        <p className="eyebrow">Something else in mind?</p>
        <p className="mt-2 text-body leading-relaxed text-ink-soft">
          As a guest you can open anything Broadly has already watched. Sign in with Google and it’ll watch new videos for you, up to three.
        </p>
        <Button className="mt-3" onClick={() => setSaid("starts Google sign-in (keeps everything you’ve built).")}>
          Sign in with Google
        </Button>
      </aside>
    </section>
  );
}

function Switcher({ current }: { current: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const i = Math.max(0, VARIANTS.findIndex((v) => v.key === current));
  const go = useCallback(
    (step: number) => {
      const next = VARIANTS[(i + step + VARIANTS.length) % VARIANTS.length]!.key;
      const q = new URLSearchParams(params);
      q.set("variant", next);
      router.replace(`${pathname}?${q}`, { scroll: false });
    },
    [i, params, pathname, router],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);
  if (process.env.NODE_ENV === "production") return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-2 py-1.5 text-paper shadow-lg">
      <button type="button" aria-label="Previous variant" onClick={() => go(-1)} className="rounded-full p-1 hover:bg-paper/15">
        <ChevronLeft className="size-4" />
      </button>
      <span className="font-mono text-small">
        {VARIANTS[i]!.key} ({VARIANTS[i]!.name})
      </span>
      <button type="button" aria-label="Next variant" onClick={() => go(1)} className="rounded-full p-1 hover:bg-paper/15">
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}

export function GuestSamplesPrototype(props: Props & { variant: string }) {
  const { variant } = props;
  return (
    <div className="mt-10">
      <p className="mb-4 rounded-md bg-paper-sunk px-3 py-2 text-small text-ink-soft">
        Prototype #132 — what a <strong>guest</strong> sees. Ready samples (processed by any learner): {props.readyIds.filter((id) => props.samples.some((s) => s.id === id)).length} of{" "}
        {props.samples.length}. Library: {props.library.length} ready videos.
      </p>
      {variant === "B" ? <VariantB {...props} /> : variant === "C" ? <VariantC {...props} /> : <VariantA {...props} />}
      <Switcher current={variant} />
    </div>
  );
}
