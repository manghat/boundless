import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Wordmark } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { WholeMapPrototype } from "./prototype";

export const metadata: Metadata = { title: "Whole map prototype", robots: { index: false } };

/** PROTOTYPE (throwaway). Question: https://github.com/manghat/boundless/issues/169 */
export default function WholeMapPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-[80rem] items-center gap-4 px-5 sm:px-8">
        <Wordmark />
        <span className="eyebrow">Prototype · the whole Learning Map · throwaway, sample data</span>
        <div className="flex-1" />
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-[80rem] px-5 pb-28 sm:px-8">
        <Suspense>
          <WholeMapPrototype />
        </Suspense>
      </main>
    </div>
  );
}
