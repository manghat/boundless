import type { Learner } from "@/lib/learner";
import { Wordmark } from "@/components/ui/brand";
import { LearnerMenu } from "./learner-menu";
import { ThemeToggle } from "./theme-toggle";

export function AppHeader({ learner, children }: { learner: Learner; children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-transparent bg-paper/80 backdrop-blur-md supports-[backdrop-filter]:bg-paper/70">
      <div className="mx-auto flex h-16 max-w-[88rem] items-center gap-4 px-5 sm:px-8">
        <Wordmark />
        <div className="min-w-0 flex-1">{children}</div>
        <ThemeToggle />
        <LearnerMenu learner={learner} />
      </div>
    </header>
  );
}
