// PROTOTYPE (#224, approach B: generated single-file HTML in a sandbox).
// Throwaway, never merged. Renders saved generations only: no Gemini, DB or auth.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { SandboxFrame } from "./sandbox-frame";

export const metadata: Metadata = { title: "Prototype B: generated HTML", robots: { index: false } };
export const dynamic = "force-dynamic";

const FACTS: { n: number; subject: string; fact: string }[] = [
  { n: 1, subject: "Maths", fact: "The derivative of f(x) is the limit of [f(x + h) − f(x)] / h as h shrinks toward zero." },
  { n: 2, subject: "Maths", fact: "In a right triangle, the square on the hypotenuse equals the sum of the squares on the other two sides." },
  { n: 3, subject: "Physics", fact: "Earth's tilt makes sunlight strike a hemisphere more directly during its summer, so the same beam heats a smaller area." },
  { n: 4, subject: "Physics", fact: "A pendulum's period depends on its length, not its mass (for small swings)." },
  { n: 5, subject: "CS", fact: "A neuron's output is a weighted sum of its inputs plus a bias, passed through an activation." },
  { n: 6, subject: "CS", fact: "Binary search finds an item in a sorted list in about log₂(n) steps by halving the range each time." },
  { n: 7, subject: "Economics", fact: "A price ceiling set below equilibrium creates a shortage." },
  { n: 8, subject: "Economics", fact: "Compound interest grows faster over time because each period's interest itself earns interest." },
  { n: 9, subject: "Biology", fact: "Enzyme activity rises with temperature up to an optimum, then falls sharply as the enzyme denatures." },
  { n: 10, subject: "Biology", fact: "When two carriers (Aa × Aa) have children, about one in four shows the recessive trait." },
  { n: 11, subject: "Language", fact: "Spanish adjectives agree with their noun in gender and number (el gato negro / las casas blancas)." },
  { n: 12, subject: "Language", fact: "Japanese puts the verb at the end of the clause (subject–object–verb), where English puts it in the middle." },
];

// Reviewer verdicts from looking at the screenshots (see RESULTS.md). Every one of these ran clean headlessly.
const VERDICT: Record<string, string> = {
  "1-2": "wrong maths",
  "1-2-fix1": "fact-checked, fixed",
  "2-2": "wrong drawing",
  "2-2-fix1": "fact-checked, still wrong",
  "3-3": "prose contradicts readout",
  "7-1": "equilibrium marker off",
  "10-1": "label shows AA for aa",
  "10-2": "label shows AA for aa",
  "10-3": "label shows AA for aa",
};

function loadDocs(): Map<number, { label: string; html: string }[]> {
  const dir = join(process.cwd(), "app/proto/html/facts");
  const out = new Map<number, { label: string; html: string }[]>();
  for (const file of readdirSync(dir).sort()) {
    const m = file.match(/^fact(\d+)-t(\d+)(-fix1)?\.html$/);
    if (!m) continue;
    const n = Number(m[1]);
    const list = out.get(n) ?? [];
    const verdict = VERDICT[`${n}-${m[2]}${m[3] ?? ""}`];
    list.push({ label: `try ${m[2]}${m[3] ? " + review" : ""}${verdict ? ` · ${verdict}` : ""}`, html: readFileSync(join(dir, file), "utf8") });
    out.set(n, list);
  }
  return out;
}

export default function HtmlPrototypePage() {
  const docs = loadDocs();
  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-8 sm:px-8">
      <p className="font-mono text-label uppercase tracking-wider text-ink-faint">Prototype B · #224 · throwaway</p>
      <h1 className="mt-1 font-display text-display-lg">Generated HTML in a sandbox</h1>
      <p className="mt-2 text-body text-ink-soft">
        Each interactive was written by gemini-3.8-flash as one HTML file, checked in headless Chromium, and saved. Here they run in{" "}
        <code className="font-mono text-ui">sandbox=&quot;allow-scripts&quot;</code> iframes with an injected{" "}
        <code className="font-mono text-ui">default-src &apos;none&apos;</code> CSP. Nothing is generated at render time. Tabs switch between
        generations; all of them ran with zero errors, and a tab names any mistake a human review found.
      </p>
      {FACTS.map((f) => (
        <section key={f.n} className="mt-10 border-t border-rule pt-5">
          <p className="font-mono text-label uppercase tracking-wider text-ink-faint">
            Fact {f.n} · {f.subject}
          </p>
          <p className="mt-1 mb-3 font-display text-lead">{f.fact}</p>
          <SandboxFrame title={`Interactive for Fact ${f.n}`} docs={docs.get(f.n) ?? []} />
        </section>
      ))}
    </main>
  );
}
