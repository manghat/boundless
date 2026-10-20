"use client";
import { useEffect } from "react";
import { BroadlyMark } from "@/components/ui/brand";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="max-w-md text-center">
        <BroadlyMark className="mx-auto size-9 opacity-70" />
        <p className="eyebrow mt-8">A wrinkle in the map</p>
        <h1 className="display mt-3 text-[1.25rem]">Something slipped.</h1>
        <p className="mt-4 text-ink-soft">Nothing you did. Your work is saved — try that again.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Button onClick={reset}>Try again</Button>
          <Button variant="secondary" onClick={() => (window.location.href = "/")}>Back to your desk</Button>
        </div>
      </div>
    </main>
  );
}
