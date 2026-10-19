"use client";
/**
 * Streams one attachment's pipeline: (read the video if Broadly hasn't yet) →
 * plan it for this outcome. It renders nothing; it reports what it has
 * received so the workspace can grow the map, queue and gaps live.
 *
 * Both endpoints persist their result server-side in `after()`, so leaving
 * the page mid-stream never loses work.
 */
import { useEffect, useRef, useState } from "react";
import { useObject } from "@ai-sdk/react";
import type { DeepPartial } from "ai";
import { outcomePlan, resourceUnderstanding, type OutcomePlan, type ResourceUnderstanding } from "@/lib/learning/schemas";
import { friendlyError } from "./derive";

export type RunStatus = "reading" | "planning" | "saving" | "error";

export type RunInfo = {
  /** Changes whenever the job is restarted, so stale reports can be ignored. */
  key: string;
  status: RunStatus;
  understanding?: DeepPartial<ResourceUnderstanding>;
  plan?: DeepPartial<OutcomePlan>;
  /** The validated plan once the stream is complete (still awaiting persistence). */
  finalPlan?: OutcomePlan;
  error?: string;
};

export type RunJob = {
  key: string;
  attachmentId: string;
  resourceId: string;
  needsReading: boolean;
  /** Regenerate a plan that already exists (stale wording). */
  refresh: boolean;
};

export function PlanRunner({ job, onUpdate }: { job: RunJob; onUpdate: (attachmentId: string, info: RunInfo) => void }) {
  const [status, setStatus] = useState<RunStatus>(job.needsReading ? "reading" : "planning");
  const [error, setError] = useState<string | undefined>();
  const [finalPlan, setFinalPlan] = useState<OutcomePlan | undefined>();
  const started = useRef(false);

  // The hooks' callbacks are captured when `submit` runs; route them through a ref so they never go stale.
  const cb = useRef<{ planNext: () => void; fail: (message: string) => void; done: (plan: OutcomePlan) => void }>(null as never);

  const understand = useObject({
    api: `/api/resources/${job.resourceId}/understand`,
    schema: resourceUnderstanding,
    onFinish: ({ object, error: err }) => {
      if (err || !object) cb.current.fail("Broadly couldn't finish reading this video. Give it another go.");
      else cb.current.planNext();
    },
    onError: (err) => cb.current.fail(friendlyError(err, "Broadly couldn't finish reading this video. Give it another go.")),
  });

  const plan = useObject({
    api: `/api/attachments/${job.attachmentId}/plan`,
    schema: outcomePlan,
    onFinish: ({ object, error: err }) => {
      if (err || !object) cb.current.fail("The plan came out incomplete. Nothing was lost — try again.");
      else cb.current.done(object);
    },
    onError: (err) => cb.current.fail(friendlyError(err, "Broadly lost the thread while planning. Try again.")),
  });

  useEffect(() => {
    cb.current = {
      planNext: () => {
        setStatus("planning");
        plan.submit({ refresh: false });
      },
      fail: (message) => {
        setError(message);
        setStatus("error");
      },
      done: (p) => {
        setFinalPlan(p);
        setStatus("saving");
      },
    };
  });

  // One run per mount. (React's dev double-mount must not start a second generation.)
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (job.needsReading) understand.submit({});
    else plan.submit({ refresh: job.refresh });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const understanding = understand.object;
  const planObject = plan.object;
  useEffect(() => {
    onUpdate(job.attachmentId, { key: job.key, status, understanding, plan: planObject, finalPlan, error });
  }, [onUpdate, job.attachmentId, job.key, status, understanding, planObject, finalPlan, error]);

  return null;
}
