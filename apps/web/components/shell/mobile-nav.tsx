"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Wordmark } from "@/components/ui/brand";

/** Below lg the sidebar folds into a drawer behind a menu button in the top bar. */
export function MobileNav({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const drawer = (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Your library">
      <button type="button" aria-label="Close" tabIndex={-1} className="absolute inset-0 bg-ink/30" onClick={() => setOpen(false)} />
      <div className="absolute inset-y-0 left-0 flex w-64 max-w-[85vw] flex-col border-r border-rule-soft bg-paper shadow-[var(--shadow-float)]">
        <div className="flex h-12 shrink-0 items-center justify-between px-4">
          <Wordmark />
          <button
            type="button"
            aria-label="Close your library"
            autoFocus
            onClick={() => setOpen(false)}
            className="grid size-8 place-items-center rounded-md text-ink-faint transition-colors hover:bg-paper-sunk hover:text-ink"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  );

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Open your library"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="-ml-1.5 grid size-8 place-items-center rounded-md text-ink-soft transition-colors hover:bg-paper-sunk hover:text-ink"
      >
        <Menu className="size-4" aria-hidden />
      </button>
      {/* Portalled: the header's backdrop-filter would otherwise trap a fixed drawer inside it. */}
      {open ? createPortal(drawer, document.body) : null}
    </div>
  );
}
