"use client";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  return (
    <button
      type="button"
      aria-label="Toggle dark mode"
      onClick={() => {
        const dark = !document.documentElement.classList.contains("dark");
        document.documentElement.classList.toggle("dark", dark);
        try {
          localStorage.setItem("broadly-theme", dark ? "dark" : "light");
        } catch {}
      }}
      className="grid size-8 place-items-center rounded-full text-ink-faint transition-colors hover:bg-paper-sunk hover:text-ink"
    >
      <Sun className="size-3.5 dark:hidden" />
      <Moon className="hidden size-3.5 dark:block" />
    </button>
  );
}
