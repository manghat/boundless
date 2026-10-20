import { SectionHead } from "@/components/ui/section-head";

/**
 * First-time promise: what will happen, in three beats. Each beat carries a
 * tiny motif using the real visual language (fit ribbon, outcome words,
 * progress states) so the Desk teaches the vocabulary before it's needed.
 */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading">
      <SectionHead id="how-heading" label="What happens next" title="Three moves, and you’re learning with a map instead of a tab." />
      <ol className="mt-6 grid gap-8 md:grid-cols-3 md:gap-0">
        <Step n="01" title="Broadly watches it" motif={<RibbonMotif />}>
          It sees the whole video — diagrams, code, demos — and tells you, candidly, which stretches are worth your time.
        </Step>
        <Step n="02" title="You say what you want to do" motif={<WordsMotif />} divided>
          Pick a suggested outcome or write your own. Your words name the map; ours are only offers.
        </Step>
        <Step n="03" title="Watch the map grow" motif={<StatesMotif />} divided>
          As you watch and show what you understand, concepts fill in. Nothing moves until you say so.
        </Step>
      </ol>
    </section>
  );
}

function Step({ n, title, motif, children, divided }: { n: string; title: string; motif: React.ReactNode; children: React.ReactNode; divided?: boolean }) {
  return (
    <li className={divided ? "md:border-l md:border-rule-soft md:pl-6" : "md:pr-6"}>
      <div className="mb-3 h-7">{motif}</div>
      <h3 className="flex items-baseline gap-2 text-[0.875rem] font-medium">
        <span className="font-mono text-[0.625rem] text-ink-faint">{n}</span>
        {title}
      </h3>
      <p className="mt-1 text-[0.8125rem] leading-relaxed text-ink-soft">{children}</p>
    </li>
  );
}

function RibbonMotif() {
  return (
    <div className="flex h-full max-w-[11rem] items-end gap-[3px]" aria-hidden>
      <span className="h-4 w-[22%] rounded-[3px] bg-living" />
      <span className="pattern-useful h-4 w-[16%] rounded-[3px] bg-ember-wash text-ember" />
      <span className="h-4 w-[28%] rounded-[3px] bg-living" />
      <span className="pattern-skip h-4 w-[14%] rounded-[3px] bg-clay-wash text-clay" />
      <span className="h-4 flex-1 rounded-[3px] bg-living" />
    </div>
  );
}

function WordsMotif() {
  return (
    <p className="display-italic flex h-full max-w-[14rem] items-end text-[0.875rem] leading-tight text-ink" aria-hidden>
      <span>
        “Explain why gradient descent{" "}
        <span className="underline decoration-living decoration-2 underline-offset-4">works</span>…”
      </span>
    </p>
  );
}

function StatesMotif() {
  const base = "size-4 rounded-full border-[1.5px]";
  return (
    <div className="flex h-full items-end gap-2" aria-hidden>
      <span className={`${base} border-ink-faint`} />
      <span className={`${base} border-living bg-living-wash`} />
      <span className={`${base} border-living bg-living`} />
      <span className="relative">
        <span className="absolute -inset-1 animate-breathe rounded-full bg-living/25" />
        <span className={`${base} relative block border-living bg-living-bright`} />
      </span>
    </div>
  );
}
