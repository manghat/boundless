"use server";

import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getLearner } from "@/lib/learner";
import { db } from "@/lib/db";
import { commonGroundOps } from "@/lib/ai/common-ground";
import { saveOwnerVerdict } from "@/lib/learning/common-ground-review";

export type VerdictState = { error: string | null } | null;

/**
 * Promote (`same`) or Retire (`different`) a pair, with the owner's one-line
 * reason; Common Ground is re-clustered at once, with no model calls.
 */
export async function ownerVerdict(_prev: VerdictState, form: FormData): Promise<{ error: string | null }> {
  const learner = await getLearner();
  if (!learner?.isOwner) notFound();
  const aKey = String(form.get("aKey") ?? "");
  const bKey = String(form.get("bKey") ?? "");
  const verdict = form.get("verdict");
  const reason = String(form.get("reason") ?? "").trim();
  if (!reason) return { error: "Add a one-line reason first." };
  if (!aKey || !bKey || (verdict !== "same" && verdict !== "different")) return { error: "That pair couldn't be read. Reload the page and try again." };
  await saveOwnerVerdict(db, commonGroundOps(), { aKey, bKey, verdict, reason });
  revalidatePath("/owner/common-ground");
  return { error: null };
}
