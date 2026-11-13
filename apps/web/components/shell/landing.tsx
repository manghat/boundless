import { BroadlyMark } from "@/components/ui/brand";
import { FirstQuestion } from "@/components/desk/first-question";
import { SignInLink } from "./sign-in-link";

const STEPS = [
  { n: "01", title: "Guess first", body: "Before each step you take a guess. It's never marked; guessing first makes the answer stick." },
  { n: "02", title: "One step at a time", body: "Broadly teaches from sources it shows you, then checks with a question whose wrong options are the usual wrong ideas." },
  { n: "03", title: "It waits for you", body: "If a step doesn't land, it tries a different way in, an example or a picture, rather than moving on." },
  { n: "04", title: "Come back in three days", body: "What you learned returns as a few questions after a gap. That's when you find out what you kept." },
] as const;

/**
 * The front door for someone with no session: their question first, an
 * account never. Below it, how a session goes and what Broadly won't do.
 */
export function Landing() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 pt-5 sm:px-6">
        <span className="flex items-center gap-2">
          <BroadlyMark className="size-6" />
          <span className="display text-lead font-medium">Broadly</span>
        </span>
        <SignInLink />
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
        <section className="pt-16 sm:pt-24">
          <p className="eyebrow">Learning that starts with your question</p>
          <div className="mt-3">
            <FirstQuestion visitor />
          </div>
          <p className="mt-6 max-w-xl text-ui leading-relaxed text-ink-soft">
            No account needed to start. Broadly teaches you the answer one step at a time, checks that each step landed, and brings it back
            a few days later to see if it stayed. Sign in when you want to keep what you made.
          </p>
        </section>

        <section aria-labelledby="how-heading" className="mt-20 border-t border-rule-soft pt-8">
          <h2 id="how-heading" className="eyebrow">
            How a session goes
          </h2>
          <ol className="mt-5 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
            {STEPS.map((s, i) => (
              <li key={s.n} className={i > 0 ? "lg:border-l lg:border-rule-soft lg:pl-5" : "lg:pr-5"}>
                <h3 className="flex items-baseline gap-2 text-body font-medium">
                  <span className="font-mono text-label text-ink-faint">{s.n}</span>
                  {s.title}
                </h3>
                <p className="mt-1 text-ui leading-relaxed text-ink-soft">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="not-heading" className="mt-14 grid gap-8 border-t border-rule-soft pt-8 md:grid-cols-2">
          <div>
            <h2 id="not-heading" className="eyebrow">
              What it won&apos;t do
            </h2>
            <p className="mt-3 text-ui leading-relaxed text-ink-soft">
              No streaks, points, grades or leaderboards. It won&apos;t do your thinking for you: in a large trial, students who leaned on a
              chatbot for answers did worse once it was taken away. It won&apos;t say you&apos;ve learned something because you watched or
              read it; only an answer you give, after a gap, counts.
            </p>
          </div>
          <div>
            <h2 className="eyebrow">Whose it is</h2>
            <p className="mt-3 text-ui leading-relaxed text-ink-soft">
              Your record is yours: download all of it, or delete all of it, any time. Broadly is open source and not for sale, the first
              project of{" "}
              <a href="https://www.thefourthr.now/first-question" className="text-ink underline decoration-rule underline-offset-2 hover:decoration-ink">
                The Fourth R
              </a>
              . It is early, English-only, and better at helping you understand than at building a practised skill.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
