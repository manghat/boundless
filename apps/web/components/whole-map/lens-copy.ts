import type { MapLens } from "@/lib/learning/schemas";

export const LENSES: MapLens[] = ["pillars", "petals", "threads"];

/** Each lens in words: its name, the idea behind it, and a line on how to read it. */
export const LENS_COPY: Record<MapLens, { name: string; idea: string; hint: string }> = {
  pillars: {
    name: "Pillars",
    idea: "Each outcome is a pillar. An idea sits as high as the reasoning beneath it, and an idea in more than one outcome stands between their pillars.",
    hint: "Height is the steps of reasoning beneath an idea; roots sit at the foot. Tap an idea to open it into its Facts.",
  },
  petals: {
    name: "Petals",
    idea: "Your outcomes are petals of one flower. The more outcomes an idea serves, the nearer the centre it sits.",
    hint: "Out in a petal: one outcome. Halfway in: two. Near the heart: three or more. Tap an idea to open it into its Facts.",
  },
  threads: {
    name: "Threads",
    idea: "Each outcome is a lane. A shared idea sits in every lane it belongs to, joined by a thread. Quiet until you tap.",
    hint: "A thread joins the same idea across lanes. Tap an idea to see its reasoning.",
  },
};
