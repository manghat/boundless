import Link from "next/link";
import { Check, CircleAlert } from "lucide-react";
import type { Resource } from "@/lib/db";
import { cn } from "@/lib/cn";
import { formatLength, thumbnailFor, timeAgo } from "./format";

/** One recent resource: what it is, and where Broadly got to with it. */
export function ResourceRow({ resource, mapCount, index }: { resource: Resource; mapCount: number; index: number }) {
  const length = formatLength(resource.durationSeconds);
  const oneLiner = resource.status === "ready" ? resource.understanding?.oneLiner : null;

  return (
    <li style={{ animation: "var(--animate-rise)", animationDelay: `${80 + index * 50}ms` }}>
      <Link
        href={`/read/${resource.id}`}
        className="group flex gap-4 rounded-2xl p-2 -m-2 transition-colors duration-300 hover:bg-paper-sunk/70 focus-visible:bg-paper-sunk/70"
      >
        <span className="relative block aspect-video w-32 shrink-0 self-start overflow-hidden rounded-lg bg-paper-deep ring-1 ring-rule-soft sm:w-40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resource.thumbnailUrl ?? thumbnailFor(resource.externalId)}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
          />
          {length && (
            <span className="absolute right-1.5 bottom-1.5 rounded bg-ink/80 px-1 py-0.5 font-mono text-[0.625rem] text-paper">{length}</span>
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="line-clamp-2 text-[0.9375rem] leading-snug font-medium group-hover:text-living">{resource.title}</span>
          <span className="text-xs text-ink-faint">
            {resource.author ? `${resource.author} · ` : ""}
            {timeAgo(resource.createdAt)}
          </span>
          {oneLiner && <span className="display-italic mt-0.5 line-clamp-2 text-[0.9375rem] leading-snug text-ink-soft">{oneLiner}</span>}
          <StatusLine status={resource.status} mapCount={mapCount} />
        </span>
      </Link>
    </li>
  );
}

function StatusLine({ status, mapCount }: { status: Resource["status"]; mapCount: number }) {
  const base = "mt-1 inline-flex items-center gap-1.5 text-xs";
  if (status === "failed") {
    return (
      <span className={cn(base, "text-danger")}>
        <CircleAlert className="size-3.5" aria-hidden /> Couldn’t finish reading this — open it to try again
      </span>
    );
  }
  if (status === "understanding") {
    return (
      <span className={cn(base, "text-ember-deep")}>
        <span className="size-2 animate-breathe rounded-full bg-ember" aria-hidden /> Broadly was mid-read — pick it back up
      </span>
    );
  }
  if (status === "new") {
    return <span className={cn(base, "text-ink-faint")}>Not read yet</span>;
  }
  return (
    <span className={cn(base, mapCount ? "text-living" : "text-ink-faint")}>
      {mapCount ? (
        <>
          <Check className="size-3.5" aria-hidden /> On {mapCount === 1 ? "a map" : `${mapCount} maps`}
        </>
      ) : (
        "Read — no outcome chosen yet"
      )}
    </span>
  );
}
