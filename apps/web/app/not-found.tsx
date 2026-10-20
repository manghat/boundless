import Link from "next/link";
import { BroadlyMark } from "@/components/ui/brand";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="max-w-md text-center">
        <BroadlyMark className="mx-auto size-9 opacity-70" />
        <p className="eyebrow mt-8">Off the map</p>
        <h1 className="display mt-3 text-[1.25rem]">There’s nothing here — yet.</h1>
        <p className="mt-4 text-ink-soft">This page may have moved, or it belongs to someone else’s desk.</p>
        <Link href="/" className="mt-8 inline-flex h-10 items-center rounded-[var(--radius-control)] bg-ink px-4 text-sm font-medium text-paper">
          Back to your desk
        </Link>
      </div>
    </main>
  );
}
