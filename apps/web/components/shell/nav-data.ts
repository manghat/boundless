import { cache } from "react";
import { listLibraryNav, listOutcomes, listResources } from "@/lib/learning/service";

/** Everything the Desk lists, loaded once per request. */
export const loadLibrary = cache(async (learnerId: string) => {
  const [outcomes, resources] = await Promise.all([listOutcomes(learnerId), listResources(learnerId)]);
  return { outcomes, resources };
});

/** The sidebar's slim view of the same library. */
export const loadNav = cache((learnerId: string) => listLibraryNav(learnerId));
