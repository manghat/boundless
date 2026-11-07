"use client";
/** PROTOTYPE ONLY. Floating bar that cycles `?variant=` (arrows or ← →). Never ships: hidden in production. */
import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function PrototypeSwitcher({ variants }: { variants: { key: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = Math.max(0, variants.findIndex((v) => v.key === (params.get("variant") ?? variants[0]!.key)));

  const go = (delta: number) => {
    const next = variants[(current + delta + variants.length) % variants.length]!;
    const q = new URLSearchParams(params.toString());
    q.set("variant", next.key);
    router.replace(`${pathname}?${q}`, { scroll: false });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, [contenteditable]") || t.isContentEditable)) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (process.env.NODE_ENV === "production") return null;
  const v = variants[current]!;
  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#111] px-2 py-1.5 font-mono text-[12px] text-white shadow-2xl ring-1 ring-white/20">
      <button type="button" onClick={() => go(-1)} className="rounded-full p-1 hover:bg-white/15" aria-label="Previous variant">
        <ChevronLeft className="size-4" />
      </button>
      <span className="px-2 whitespace-nowrap">
        {v.key} ({v.name})
      </span>
      <button type="button" onClick={() => go(1)} className="rounded-full p-1 hover:bg-white/15" aria-label="Next variant">
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
