import { getLearner } from "@/lib/learner";
import { GuestGate } from "@/components/shell/guest-gate";
import { AppHeader } from "@/components/shell/app-header";

export default async function HomePage() {
  const learner = await getLearner();
  if (!learner) return <GuestGate />;
  return (
    <>
      <AppHeader learner={learner} />
      <main className="mx-auto max-w-5xl px-8 py-24">
        <h1 className="display text-6xl">Hello, {learner.isGuest ? "guest" : learner.name}.</h1>
      </main>
    </>
  );
}
