/**
 * PROTOTYPE — throwaway (#141, "What does the Outcome Statement editor look like?").
 *
 * Three variants of the Outcome Statement editor, switchable via `?variant=A|B|C`,
 * each shown on three surfaces via `?surface=picker|goal|workspace`:
 *   A — The reflection is the editor (tappable slots inside one tentative sentence)
 *   B — Free text, Broadly reads along (one text box + live "Here's what I'll plan for")
 *   C — One question at a time (stepper, then a parts sheet in the workspace)
 *
 * All three share the decided rules from #138/#139/#140/#143 (articulation.ts) and
 * differ only in shape. Fixtures only: no model, no database. Lives on the throwaway
 * branch prototype/outcome-statement-editor and is never merged.
 */
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Wordmark } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { Playground } from "./playground";

export const metadata: Metadata = { title: "Outcome Statement editor prototype", robots: { index: false } };

export default function OutcomeStatementEditorPrototype() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="min-h-dvh">
      <header className="flex h-16 items-center gap-4 border-b border-rule-soft px-5 sm:px-8">
        <Wordmark />
        <span className="eyebrow">Prototype · Outcome Statement editor</span>
        <div className="flex-1" />
        <ThemeToggle />
      </header>
      <Suspense>
        <Playground />
      </Suspense>
    </div>
  );
}
