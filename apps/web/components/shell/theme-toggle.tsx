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
      className="grid size-9 place-items-center rounded-full text-ink-faint transition-colors hover:bg-paper-sunk hover:text-ink"
    >
      <Sun className="size-4 dark:hidden" />
      <Moon className="hidden size-4 dark:block" />
    </button>
  );
}
