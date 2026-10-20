import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { BroadlyMark } from "@/components/ui/brand";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="max-w-md text-center">
        <BroadlyMark className="mx-auto size-9 opacity-70" />
        <p className="eyebrow mt-8">Off the map</p>
        <h1 className="display mt-3 text-display">There’s nothing here — yet.</h1>
        <p className="mt-4 text-ink-soft">This page may have moved, or it belongs to someone else’s desk.</p>
        <Link href="/" className={buttonClass({ size: "lg", className: "mt-8" })}>
          Back to your desk
        </Link>
      </div>
    </main>
  );
}
