import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Wordmark } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { UntangleFlowPrototype } from "./prototype";

export const metadata: Metadata = { title: "Untangle page movement · prototype", robots: { index: false } };

/** PROTOTYPE (throwaway) — #221. A scripted Untangle, three ways the page moves. Dev only. */
export default function UntangleFlowPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-[88rem] items-center gap-4 px-5 sm:px-8">
        <Wordmark />
        <span className="eyebrow">Prototype · #221 lesson page movement</span>
        <div className="flex-1" />
        <ThemeToggle />
      </header>
      <div className="mx-auto max-w-[88rem] px-5 pb-28 sm:px-8">
        <p className="eyebrow">Untangle</p>
        <h1 className="display mt-1 mb-6 max-w-3xl text-display-lg">Why savings grow faster over time</h1>
        <UntangleFlowPrototype />
      </div>
    </div>
  );
}
