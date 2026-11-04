import Link from "next/link";
import { House, Network, NotebookPen } from "lucide-react";
import type { Learner } from "@/lib/learner";
import { cn } from "@/lib/cn";
import { Wordmark } from "@/components/ui/brand";
import { thumbnailFor } from "@/components/desk/format";
import { AppHeader } from "./app-header";
import { FocusSidebar } from "./focus-sidebar";
import { MobileNav } from "./mobile-nav";
import { loadNav } from "./nav-data";

export type ShellActive = { kind: "desk" } | { kind: "map" } | { kind: "you" } | { kind: "outcome"; id: string } | { kind: "resource"; id: string };

/**
 * The app frame: a quiet sidebar holding your maps and recent reads, a slim
 * top bar for where you are, and the page beside them. Pages that want to
 * feel like a tool (Workspace, Reading Room) fill the remaining height.
 * Focus pages (an Untangle, a Practice Session) fold the sidebar to a slim
 * rail, with a toggle to bring it back.
 */
export async function AppShell({
  learner,
  active,
  bar,
  focus = false,
  children,
}: {
  learner: Learner;
  active: ShellActive;
  bar?: React.ReactNode;
  /** A page to learn on: the sidebar starts folded. */
  focus?: boolean;
  children: React.ReactNode;
}) {
  const { outcomes, resources } = await loadNav(learner.id);

  const nav = (
    <nav aria-label="Library" className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-2 pt-2 pb-4 text-ui">
      <Link
        href="/"
        aria-current={active.kind === "desk" ? "page" : undefined}
        className={cn(navItem, active.kind === "desk" && navActive)}
      >
        <House className="size-3.5 shrink-0 text-ink-faint" aria-hidden />
        Desk
      </Link>
      <Link
        href="/map"
        aria-current={active.kind === "map" ? "page" : undefined}
        className={cn(navItem, "-mt-4", active.kind === "map" && navActive)}
      >
        <Network className="size-3.5 shrink-0 text-ink-faint" aria-hidden />
        Whole map
      </Link>
      <Link
        href="/you"
        aria-current={active.kind === "you" ? "page" : undefined}
        className={cn(navItem, "-mt-4", active.kind === "you" && navActive)}
      >
        <NotebookPen className="size-3.5 shrink-0 text-ink-faint" aria-hidden />
        What I keep in mind
      </Link>

      <div>
        <p className="eyebrow px-2 pb-1.5">Maps</p>
        {outcomes.length === 0 ? (
          <p className="px-2 text-small leading-snug text-ink-faint">Your maps will gather here.</p>
        ) : (
          <ul className="space-y-px">
            {outcomes.map((o) => {
              const isActive = active.kind === "outcome" && active.id === o.id;
              return (
                <li key={o.id}>
                  <Link
                    href={`/o/${o.id}`}
                    aria-current={isActive ? "page" : undefined}
                    title={o.label}
                    className={cn(navItem, "items-start", isActive && navActive)}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "mt-[0.3rem] size-2 shrink-0 rounded-full border-[1.5px]",
                        o.demonstrated ? "border-living bg-living" : o.nodeCount ? "border-living bg-living-wash" : "border-ink-faint",
                      )}
                    />
                    <span className="line-clamp-2 leading-snug">{o.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {resources.length > 0 ? (
        <div>
          <p className="eyebrow px-2 pb-1.5">Recently read</p>
          <ul className="space-y-px">
            {resources.map((r) => {
              const isActive = active.kind === "resource" && active.id === r.id;
              return (
                <li key={r.id}>
                  <Link
                    href={`/read/${r.id}`}
                    aria-current={isActive ? "page" : undefined}
                    title={r.title}
                    className={cn(navItem, isActive && navActive)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.thumbnailUrl ?? thumbnailFor(r.externalId)}
                      alt=""
                      className="aspect-video w-6 shrink-0 rounded-[3px] object-cover ring-1 ring-rule-soft"
                    />
                    <span className="truncate text-ink-soft">{r.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </nav>
  );

  return (
    <div className={cn(focus ? "lg:pl-12" : "lg:pl-56", "print:pl-0")}>
      {focus ? (
        <FocusSidebar>{nav}</FocusSidebar>
      ) : (
        <aside
          aria-label="Your library"
          className="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col border-r border-rule-soft bg-paper-sunk/50 lg:flex print:hidden"
        >
          <div className="flex h-12 shrink-0 items-center px-4">
            <Wordmark />
          </div>

          {nav}
        </aside>
      )}

      <AppHeader learner={learner} withSidebar={!focus} menu={<MobileNav>{nav}</MobileNav>}>
        {bar}
      </AppHeader>
      {children}
    </div>
  );
}

const navItem = "flex items-center gap-2 rounded-md px-2 py-1.5 text-ink transition-colors hover:bg-paper-deep/60";
const navActive = "bg-paper-raised shadow-[var(--shadow-lift)] hover:bg-paper-raised";
