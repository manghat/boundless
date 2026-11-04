import type { Learner } from "@/lib/learner";
import { cn } from "@/lib/cn";
import { Wordmark } from "@/components/ui/brand";
import { LearnerMenu } from "./learner-menu";
import { ThemeToggle } from "./theme-toggle";

/** The slim top bar. Beside the sidebar it drops the wordmark, which the sidebar already carries. */
export function AppHeader({
  learner,
  withSidebar,
  menu,
  children,
}: {
  learner: Learner;
  withSidebar?: boolean;
  /** Small-screen stand-in for the sidebar. */
  menu?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 h-12 border-b border-rule-soft bg-paper/85 backdrop-blur-md supports-[backdrop-filter]:bg-paper/75 print:hidden">
      <div className="flex h-full items-center gap-3 px-4 sm:px-6">
        {menu}
        <span className={cn("shrink-0", withSidebar && "lg:hidden", children && !withSidebar && "max-sm:hidden")}>
          <Wordmark />
        </span>
        <div className="min-w-0 flex-1">{children}</div>
        <ThemeToggle />
        <LearnerMenu learner={learner} />
      </div>
    </header>
  );
}
