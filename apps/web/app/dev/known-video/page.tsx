import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Wordmark } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { KnownVideoPrototype } from "./prototype";

/**
 * PROTOTYPE (#302), throwaway, branch prototype/known-video only.
 * Three variants of how a Known Video shows in an Exploration Pocket / Repair
 * Activity next to web results, switchable via `?variant=A|B|C`, with
 * `?scenario=` for the cases. Fixture data, no writes.
 */
export const metadata: Metadata = { title: "Known Video prototype", robots: { index: false } };

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-[48rem] items-center gap-4 px-5 sm:px-8">
        <Wordmark />
        <span className="eyebrow">Known Video prototype</span>
        <div className="flex-1" />
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-[48rem] px-5 pb-28 sm:px-8">
        <Suspense>
          <KnownVideoPrototype />
        </Suspense>
      </main>
    </div>
  );
}
