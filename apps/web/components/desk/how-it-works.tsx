/**
 * First-time promise: what will happen, in three beats. Each beat carries a
 * tiny motif using the real visual language (fit ribbon, outcome words,
 * progress states) so the Desk teaches the vocabulary before it's needed.
 */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="rounded-[2rem] bg-paper-sunk px-6 py-10 sm:px-10 sm:py-12">
      <p className="eyebrow">What happens next</p>
      <h2 id="how-heading" className="display mt-3 max-w-2xl text-[clamp(1.75rem,3.4vw,2.5rem)] font-medium">
        Three moves, and you’re learning with a map instead of a tab.
      </h2>
      <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-0">
        <Step n="1" title="Broadly watches it" motif={<RibbonMotif />}>
          It sees the whole video — diagrams, code, demos — and tells you, candidly, which stretches are worth your time.
        </Step>
        <Step n="2" title="You say what you want to do" motif={<WordsMotif />} divided>
          Pick a suggested outcome or write your own. Your words name the map; ours are only offers.
        </Step>
        <Step n="3" title="Watch the map grow" motif={<StatesMotif />} divided>
          As you watch and show what you understand, concepts fill in. Nothing moves until you say so.
        </Step>
      </ol>
    </section>
  );
}

function Step({ n, title, motif, children, divided }: { n: string; title: string; motif: React.ReactNode; children: React.ReactNode; divided?: boolean }) {
  return (
    <li className={divided ? "md:border-l md:border-rule md:pl-8" : "md:pr-8"}>
      <div className="mb-5 h-12">{motif}</div>
      <p className="eyebrow">Step {n}</p>
      <h3 className="display mt-1.5 text-xl font-medium">{title}</h3>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{children}</p>
    </li>
  );
}

function RibbonMotif() {
  return (
    <div className="flex h-full max-w-[15rem] items-end gap-[3px]" aria-hidden>
      <span className="h-6 w-[22%] rounded-[5px] bg-living" />
      <span className="pattern-useful h-6 w-[16%] rounded-[5px] bg-ember-wash text-ember" />
      <span className="h-6 w-[28%] rounded-[5px] bg-living" />
      <span className="pattern-skip h-6 w-[14%] rounded-[5px] bg-clay-wash text-clay" />
      <span className="h-6 flex-1 rounded-[5px] bg-living" />
    </div>
  );
}

function WordsMotif() {
  return (
    <p className="display-italic flex h-full max-w-[15rem] items-end text-[1.0625rem] leading-tight text-ink" aria-hidden>
      <span>
        “Explain why gradient descent{" "}
        <span className="underline decoration-living decoration-2 underline-offset-4">works</span>…”
      </span>
    </p>
  );
}

function StatesMotif() {
  const base = "size-6 rounded-full border-[1.5px]";
  return (
    <div className="flex h-full items-end gap-3" aria-hidden>
      <span className={`${base} border-ink-faint`} />
      <span className={`${base} border-living bg-living-wash`} />
      <span className={`${base} border-living bg-living`} />
      <span className="relative">
        <span className="absolute -inset-1.5 animate-breathe rounded-full bg-living/25" />
        <span className={`${base} relative block border-living bg-living-bright`} />
      </span>
    </div>
  );
}
