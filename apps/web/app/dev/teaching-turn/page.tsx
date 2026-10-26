import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Prototype } from "./prototype";

export const metadata: Metadata = { title: "Teaching turn prototype", robots: { index: false } };

/**
 * PROTOTYPE (throwaway) for #155, "What does a teaching turn look like?".
 * Never merged. Variants: /dev/teaching-turn?variant=A|B|C
 */
export default function TeachingTurnPrototypePage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Prototype />;
}
