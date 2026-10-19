import { cache } from "react";
import { listOutcomes, listResources } from "@/lib/learning/service";

/** Everything the sidebar and the Desk list, loaded once per request. */
export const loadLibrary = cache(async (learnerId: string) => {
  const [outcomes, resources] = await Promise.all([listOutcomes(learnerId), listResources(learnerId)]);
  return { outcomes, resources };
});
