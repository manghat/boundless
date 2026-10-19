import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Wordmark } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { MapPlayground } from "./playground";

export const metadata: Metadata = { title: "Living Map playground", robots: { index: false } };

export default function MapPlaygroundPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-[88rem] items-center gap-4 px-5 sm:px-8">
        <Wordmark />
        <span className="eyebrow">Living Map playground</span>
        <div className="flex-1" />
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-[88rem] px-5 pb-24 sm:px-8">
        <MapPlayground />
      </main>
    </div>
  );
}
