import { headers } from "next/headers";
import {
  createLearningLibraryStore,
  createNeonDatabase,
  createOutcomeCandidateProjectionStore,
  DrizzleOpenedOutcomeStore,
} from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";
import { handleLoadLearnerHome } from "@/lib/learner-home/home";
import { LearnerHome } from "@/components/learner-home";

const databaseUrl = process.env["DATABASE_URL"];
const libraryStore = createLearningLibraryStore();
const candidateStore = createOutcomeCandidateProjectionStore();
const openedOutcomeStore = databaseUrl
  ? new DrizzleOpenedOutcomeStore(createNeonDatabase(databaseUrl))
  : null;

export default async function HomePage() {
  const auth = await resolveAuthContext(await headers());
  // The server-rendered shell (root layout) renders the sign-in surface for
  // unauthenticated visitors; nothing to render here in that case.
  if (auth.status !== "authenticated") {
    return null;
  }

  if (!libraryStore || !openedOutcomeStore || !candidateStore) {
    throw new Error("DATABASE_URL is not configured for Learner Home.");
  }

  const data = await handleLoadLearnerHome(
    auth.ctx,
    libraryStore,
    openedOutcomeStore,
    candidateStore,
  );

  return <LearnerHome data={data} />;
}
