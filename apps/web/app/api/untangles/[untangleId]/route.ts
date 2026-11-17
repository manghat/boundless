import { NextResponse } from "next/server";
import { z } from "zod";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { gut, learnerControl, problemAbout, problemReason } from "@/lib/learning/schemas";
import { scheduleCheckpoint } from "@/lib/learning/checkpoint-schedule";
import { admitAiSession, LearningError, guestMayContinue } from "@/lib/learning/service";
import { acceptUntangleOffer, getUntangle } from "@/lib/learning/untangle-service";
import { needsReadmission, stepsLeft, type UntangleEvent } from "@/lib/learning/untangle";
import { runAndSave, untangleView } from "@/lib/learning/untangle-run";
import { scheduleHtmlBuilds } from "@/lib/learning/untangle-html-build";
import { htmlBuildsOf } from "@/lib/learning/untangle-html";

/**
 * 300 s: the tutor's steps, then one generated-HTML build (#247) after the
 * response (~36 s of generation, a headless check of up to 30 s, and vision).
 * A build cut off anyway reads as dropped once `HTML_BUILD_TIMEOUT_MS` passes.
 */
export const maxDuration = 300;

/**
 * The Untangle as it stands. No model work. `?builds=2,3`: only those steps'
 * generated-HTML builds (pending, built or dropped), which is what the page
 * polls while a build is pending, rather than the whole state each time.
 */
export const GET = route(async (req: Request, ctx: { params: Promise<{ untangleId: string }> }) => {
  const learner = await requireLearner();
  const { untangleId } = await ctx.params;
  const row = await getUntangle(learner.id, untangleId);
  const builds = new URL(req.url).searchParams.get("builds");
  if (builds !== null) {
    const steps = builds
      .split(",")
      .map(Number)
      .filter((n) => Number.isInteger(n) && n >= 0)
      .slice(0, 50);
    return NextResponse.json({ builds: htmlBuildsOf(untangleView(row.state), steps) });
  }
  return NextResponse.json({ state: untangleView(row.state) });
});

/** The events a learner sends. The rest (Edge Finding's parts, a planned Route, a teaching, a verdict, the close) come only from the tutor. */
const learnerEvent = z.discriminatedUnion("type", [
  z.object({ type: z.literal("edge-answer"), choice: z.number().int().min(0).max(5).nullable(), thinking: z.string().max(8000) }),
  z.object({ type: z.literal("edge-skip") }),
  z.object({ type: z.literal("confirm-route"), dropped: z.array(z.string()).max(10).optional() }),
  /** `pick`: on a hunch with options, the 0-based guess, or null for "I don't know". */
  z.object({ type: z.literal("hunch"), text: z.string().max(4000), pick: z.number().int().min(0).max(3).nullable().optional() }),
  z.object({
    type: z.literal("answer"),
    answer: z.string().max(4000),
    thinking: z.string().max(8000),
    gut: gut.nullable(),
    dontKnow: z.boolean().optional(),
    /** On a check with options: the 0-based option picked, or null for "I don't know". */
    pick: z.number().int().min(0).max(3).nullable().optional(),
  }),
  /** On a contrast question with options: the 0-based pick (null for "I don't know") and the thinking beside it. */
  z.object({
    type: z.literal("contrast-answer"),
    text: z.string().max(4000),
    pick: z.number().int().min(0).max(3).nullable().optional(),
    thinking: z.string().max(8000).optional(),
  }),
  /** Explain it differently, Show me an example, I'm lost, Move on anyway. */
  z.object({ type: z.literal("control"), control: learnerControl }),
  /** Report a problem with a step's check or teaching: a reason and an optional note. */
  z.object({ type: z.literal("report"), step: z.number().int().min(0).max(500), about: problemAbout, reason: problemReason, note: z.string().max(2000) }),
  z.object({ type: z.literal("explain-goal"), text: z.string().max(8000) }),
  z.object({ type: z.literal("goal-stop") }),
  z.object({ type: z.literal("settle-offer"), accepted: z.boolean() }),
  z.object({ type: z.literal("resume") }),
]);

/** Move an Untangle on by one learner event; Broadly's steps follow until it's the learner's turn again. */
export const POST = route(async (req: Request, ctx: { params: Promise<{ untangleId: string }> }) => {
  const learner = await requireLearner();
  await guestMayContinue(learner);
  const { untangleId } = await ctx.params;
  const body = z.object({ event: learnerEvent }).safeParse(await req.json().catch(() => null));
  if (!body.success) throw new LearningError("That isn't something an Untangle can take.", 400);
  const event: UntangleEvent = body.data.event;
  const row = await getUntangle(learner.id, untangleId);
  // A session started on an earlier day is admitted again, for its remaining steps only.
  if (row.state.status !== "closed" && needsReadmission(row.lastActivityAt, new Date())) {
    await admitAiSession(learner, "untangle", { stepsLeft: stepsLeft(row.state) });
  }
  const state = await runAndSave(learner, row, event, { htmlBuilds: true });
  // Let me play with it found no kit widget, with the generated-HTML fallback on: built after the words are sent.
  scheduleHtmlBuilds(learner, row.state, state);
  // Housekeeping (same-idea checks, due dates, offer readiness) runs after the session closes, never while the learner waits.
  if (row.state.status !== "closed" && state.status === "closed") scheduleCheckpoint(learner.id);
  if (event.type === "settle-offer" && state.offerSettled === "accepted" && row.state.offerSettled === null) {
    await acceptUntangleOffer(learner.id, state);
  }
  return NextResponse.json({ state: untangleView(state) });
});
