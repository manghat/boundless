import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Prototype } from "./prototype";

export const metadata: Metadata = { title: "Practice session prototype", robots: { index: false } };

/**
 * PROTOTYPE (throwaway) for #156, "What does a practice session look like?".
 * Never merged. /dev/practice-session?variant=A|B|C&entry=desk|video|goal|map|fresh
 */
export default function PracticeSessionPrototypePage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Prototype />;
}
