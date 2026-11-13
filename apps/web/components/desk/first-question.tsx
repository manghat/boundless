"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { signInWithGoogle, startAsGuest } from "@/lib/auth-client";
import { SIDEWAYS } from "@/lib/post-for-id";
import { Button } from "@/components/ui/button";
import { GoogleG } from "@/components/ui/google-g";
import { cn } from "@/lib/cn";

/** Questions a curious 16-year-old or a curious 60-year-old might bring. Tapping one asks it. */
export const EXAMPLE_QUESTIONS = [
  "Why is the sky blue, but sunsets red?",
  "How do noise-cancelling headphones cancel noise?",
  "Why does ice float when most solids sink?",
  "How does a vaccine teach your body to fight?",
  "Why does printing more money make prices rise?",
  "How does a neural network learn from mistakes?",
] as const;

type Answer = { id: string; outcomeId: string } | { error: string; signIn: boolean };

async function ask(question: string): Promise<Answer> {
  const res = await fetch("/api/questions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question }) }).catch(() => null);
  const out = (await res?.json().catch(() => null)) as { id?: string; outcomeId?: string; error?: string; reason?: string } | null;
  if (res?.ok && out?.id && out.outcomeId) return { id: out.id, outcomeId: out.outcomeId };
  return { error: out?.error ?? SIDEWAYS, signIn: out?.reason === "sign-in-to-continue" };
}

/**
 * First Question: the front door. One box, "What are you wondering about?",
 * and teaching starts. A visitor with no session becomes a guest first, so
 * nothing stands between the question and the first step. The question, in
 * the learner's words, is the outcome; sharpening it into a statement can
 * come later, once they know enough to say what they want.
 */
export function FirstQuestion({ visitor = false, compact = false }: { visitor?: boolean; compact?: boolean }) {
  const router = useRouter();
  const box = useRef<HTMLTextAreaElement>(null);
  const [words, setWords] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; signIn: boolean } | null>(null);

  const go = async (question: string) => {
    const q = question.trim();
    if (q.length < 3 || busy) return;
    setBusy(true);
    setError(null);
    if (visitor && !(await startAsGuest())) {
      setBusy(false);
      return setError({ text: SIDEWAYS, signIn: true });
    }
    const out = await ask(q);
    if ("error" in out) {
      setBusy(false);
      return setError({ text: out.error, signIn: out.signIn });
    }
    router.push(`/o/${out.outcomeId}/untangle/${out.id}`);
  };

  return (
    <section aria-labelledby="first-question" className={cn("relative", compact ? "" : "max-w-2xl")}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void go(words);
        }}
      >
        <label id="first-question" htmlFor="first-question-box" className={cn("display block font-medium", compact ? "text-display" : "text-display-lg")}>
          What are you <span className="display-italic text-living">wondering about?</span>
        </label>
        <div className="mt-3 flex items-end gap-2 border-b-2 border-ink-faint/60 pb-1 focus-within:border-living">
          <textarea
            id="first-question-box"
            ref={box}
            value={words}
            onChange={(e) => setWords(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void go(words);
              }
            }}
            rows={compact ? 1 : 2}
            maxLength={300}
            enterKeyHint="go"
            disabled={busy}
            placeholder="Ask it the way you'd ask a friend who knows"
            className="min-h-10 flex-1 resize-none bg-transparent text-lead leading-relaxed text-ink outline-none placeholder:text-ink-faint/70"
          />
          <Button type="submit" size="sm" disabled={busy || words.trim().length < 3} aria-label="Start untangling it">
            {busy ? "Starting…" : "Untangle it"} <ArrowRight className="size-3.5" aria-hidden />
          </Button>
        </div>
      </form>

      {error && (
        <div role="alert" className="mt-3 flex flex-wrap items-center gap-3 text-ui text-ink">
          <span>{error.text}</span>
          {error.signIn && (
            <Button size="sm" variant="secondary" onClick={() => void signInWithGoogle(window.location.pathname)}>
              <GoogleG /> Sign in with Google
            </Button>
          )}
        </div>
      )}

      <div className="mt-4">
        <p className="text-caption text-ink-faint">Or borrow one of these</p>
        <ul className="mt-1.5 flex flex-wrap gap-1.5">
          {(compact ? EXAMPLE_QUESTIONS.slice(0, 3) : EXAMPLE_QUESTIONS).map((q) => (
            <li key={q}>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setWords(q);
                  void go(q);
                }}
                className="rounded-full border border-rule-soft px-2.5 py-1 text-small text-ink-soft transition-colors enabled:hover:border-ink-faint enabled:hover:text-ink disabled:opacity-50"
              >
                {q}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
