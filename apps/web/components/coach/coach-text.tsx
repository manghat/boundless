import { Fragment } from "react";

/**
 * The coach speaks in plain sentences, but models love a little markdown.
 * Render **bold**, *italic*, `code` and "- " bullets as real elements, and
 * everything else as text — never as HTML.
 */
const INLINE = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\*[^*\s][^*\n]*\*)/g;

/**
 * The coach is asked for plain-text maths, but a stray `$\delta_2$` still
 * slips through. Read `$…$` as maths only when it hugs its contents and isn't
 * followed by a digit (so "$5 and $10" stays money), then spell it in Unicode.
 */
const MATH = /\$(?=\S)([^$\n]*?\S)\$(?!\d)/g;
const SYMBOLS: Record<string, string> = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", Delta: "Δ", epsilon: "ε", eta: "η", theta: "θ", lambda: "λ",
  mu: "μ", pi: "π", sigma: "σ", Sigma: "Σ", tau: "τ", phi: "φ", omega: "ω", nabla: "∇", partial: "∂",
  times: "×", cdot: "·", div: "÷", pm: "±", le: "≤", leq: "≤", ge: "≥", geq: "≥", neq: "≠", approx: "≈",
  to: "→", rightarrow: "→", infty: "∞", sum: "Σ", sqrt: "√", in: "∈",
};
const SUB: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉", "+": "₊", "-": "₋", i: "ᵢ", j: "ⱼ", n: "ₙ" };
const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻", T: "ᵀ", n: "ⁿ" };

const script = (chars: string, map: Record<string, string>, mark: string) =>
  [...chars].every((c) => map[c]) ? [...chars].map((c) => map[c]).join("") : `${mark}${chars}`;

function plainMath(text: string) {
  return text.replace(MATH, (_, tex: string) =>
    tex
      .replace(/\\([A-Za-z]+)/g, (_m, name: string) => SYMBOLS[name] ?? name)
      .replace(/_\{([^}]*)\}|_(\S)/g, (_m, group?: string, one?: string) => script(group ?? one!, SUB, "_"))
      .replace(/\^\{([^}]*)\}|\^(\S)/g, (_m, group?: string, one?: string) => script(group ?? one!, SUP, "^"))
      .replace(/[{}]/g, ""),
  );
}

function Inline({ text }: { text: string }) {
  return (
    <>
      {plainMath(text).split(INLINE).map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return <code key={i} className="rounded bg-paper-sunk px-1 py-0.5 font-mono text-[0.85em]">{part.slice(1, -1)}</code>;
        if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

export function CoachText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim());
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\s*[-*•]\s+/.test(l))) {
          return (
            <ul key={i} className="my-2 space-y-1 first:mt-0 last:mb-0">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.7em] size-1 shrink-0 rounded-full bg-living" />
                  <span><Inline text={l.replace(/^\s*[-*•]\s+/, "")} /></span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="my-2 first:mt-0 last:mb-0">
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                <Inline text={l} />
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}
