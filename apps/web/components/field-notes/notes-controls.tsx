"use client";
import { useSyncExternalStore } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Read again as printing starts, so a tab left open overnight prints today. */
function onPrint(change: () => void) {
  window.addEventListener("beforeprint", change);
  return () => window.removeEventListener("beforeprint", change);
}
const today = () => new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

/** Today where the learner is, not where the server is: it's what the printed sheet is dated. */
export function TodaysDate({ className }: { className?: string }) {
  const date = useSyncExternalStore(onPrint, today, () => null);
  return <p className={className}>{date ?? " "}</p>;
}

export function PrintButton() {
  return (
    <Button variant="secondary" size="sm" className="shrink-0 print:hidden" onClick={() => window.print()}>
      <Printer className="size-3.5" aria-hidden />
      Print
    </Button>
  );
}
