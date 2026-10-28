"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { BroadlyMark, Wordmark } from "@/components/ui/brand";

/**
 * The sidebar on a focus page (an Untangle, a Practice Session): folded to a
 * slim rail so the learning gets the room. The toggle lays the library over
 * the page, without pushing it around; Escape or moving on folds it again.
 */
export function FocusSidebar({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <aside
        aria-label="Your library, folded"
        data-open={open}
        className="fixed inset-y-0 left-0 z-40 hidden w-12 flex-col items-center gap-2 border-r border-rule-soft bg-paper-sunk/50 pt-2.5 lg:flex"
      >
        <BroadlyMark className="size-6" />
        <button
          type="button"
          aria-label="Open your library"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="grid size-8 place-items-center rounded-md text-ink-faint transition-colors hover:bg-paper-deep/60 hover:text-ink"
        >
          <PanelLeftOpen className="size-4" aria-hidden />
        </button>
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 hidden lg:block">
          <button type="button" aria-label="Fold your library" tabIndex={-1} className="absolute inset-0 bg-ink/15" onClick={() => setOpen(false)} />
          <aside aria-label="Your library" className="absolute inset-y-0 left-0 flex w-56 flex-col border-r border-rule-soft bg-paper shadow-[var(--shadow-float)]">
            <div className="flex h-12 shrink-0 items-center justify-between px-4">
              <Wordmark />
              <button
                type="button"
                aria-label="Fold your library"
                autoFocus
                onClick={() => setOpen(false)}
                className="grid size-8 place-items-center rounded-md text-ink-faint transition-colors hover:bg-paper-sunk hover:text-ink"
              >
                <PanelLeftClose className="size-4" aria-hidden />
              </button>
            </div>
            {children}
          </aside>
        </div>
      )}
    </>
  );
}
