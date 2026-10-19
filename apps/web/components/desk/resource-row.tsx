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
        className="group flex gap-3 border-b border-rule-soft py-3 transition-colors duration-200 hover:bg-paper-sunk/50 focus-visible:bg-paper-sunk/50"
      >
        <span className="relative block aspect-video w-24 shrink-0 self-start overflow-hidden rounded-md bg-paper-deep ring-1 ring-rule-soft">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resource.thumbnailUrl ?? thumbnailFor(resource.externalId)}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
          />
          {length && (
            <span className="absolute right-1 bottom-1 rounded-sm bg-ink/80 px-1 font-mono text-[0.5625rem] text-paper">{length}</span>
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="line-clamp-1 text-[0.8125rem] leading-snug font-medium group-hover:text-living">{resource.title}</span>
          <span className="text-[0.6875rem] text-ink-faint">
            {resource.author ? `${resource.author} · ` : ""}
            {timeAgo(resource.createdAt)}
          </span>
          {oneLiner && <span className="line-clamp-1 text-[0.75rem] leading-snug text-ink-soft">{oneLiner}</span>}
          <StatusLine status={resource.status} mapCount={mapCount} />
        </span>
      </Link>
    </li>
  );
}

function StatusLine({ status, mapCount }: { status: Resource["status"]; mapCount: number }) {
  const base = "mt-0.5 inline-flex items-center gap-1.5 text-[0.6875rem]";
  if (status === "failed") {
    return (
      <span className={cn(base, "text-danger")}>
        <CircleAlert className="size-3" aria-hidden /> Couldn’t finish reading this — open it to try again
      </span>
    );
  }
  if (status === "understanding") {
    return (
      <span className={cn(base, "text-ember-deep")}>
        <span className="size-1.5 animate-breathe rounded-full bg-ember" aria-hidden /> Broadly was mid-read — pick it back up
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
          <Check className="size-3" aria-hidden /> On {mapCount === 1 ? "a map" : `${mapCount} maps`}
        </>
      ) : (
        "Read — no outcome chosen yet"
      )}
    </span>
  );
}
