import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the named type scale in globals.css, so `text-ui` is
// treated as a font size rather than a colour and survives next to `text-ink`.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["label", "caption", "small", "ui", "body", "lead", "display", "display-lg"] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
