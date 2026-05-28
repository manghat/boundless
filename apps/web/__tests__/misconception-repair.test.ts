import { describe, expect, it } from "vitest";
import { EvidenceKind, MisconceptionState } from "@broadly/domain";
import { evidenceDesignFixture } from "@broadly/ai-tasks";
import { assessSubmittedEvidence } from "@/lib/evidence-assessment";
import {
  advanceMisconceptionState,
  buildMisconceptionLearningGap,
  buildRepairQueueItems,
  confirmMisconception,
  detectSuspectedMisconceptions,
  type ConfirmedMisconceptionRecord,
} from "@/lib/misconception-repair";

const RESOURCE_ID = "youtube:fit";
const PRIMARY_OUTCOME = "Apply asymptotic notation";

function suspectedFromAmbiguousAnswer() {
  const assessment = assessSubmittedEvidence({
    primaryOutcomeLabel: PRIMARY_OUTCOME,
    rubricPreview: evidenceDesignFixture.rubricPreview,
    kind: EvidenceKind.ReflectionNote,
    content:
      "Merge sort is Θ(n log n) so I'd also call it O(n log n) — they mean the same thing as far as I can tell.",
  });
  return {
    assessment,
    suspects: detectSuspectedMisconceptions({
      resourceId: RESOURCE_ID,
      suspectedFromAssessment: assessment.suspectedMisconceptions,
    }),
  };
}

describe("evidence assessment — suspected misconceptions", () => {
  it("flags an ambiguous Big-O / Θ answer as Suspected, not Confirmed", () => {
    const { assessment, suspects } = suspectedFromAmbiguousAnswer();

    expect(assessment.suspectedMisconceptions.length).toBeGreaterThan(0);
    expect(suspects).toHaveLength(1);
    expect(suspects[0]?.state).toBe(MisconceptionState.ReadyToExplore);
    expect(suspects[0]?.clarifyingPrompt).toMatch(/Ω|tight|upper/i);
  });

  it("does not flag a vague answer with no rubric-aligned claim as a misconception", () => {
    const assessment = assessSubmittedEvidence({
      primaryOutcomeLabel: PRIMARY_OUTCOME,
      rubricPreview: evidenceDesignFixture.rubricPreview,
      kind: EvidenceKind.ReflectionNote,
      content: "I watched the video and it was helpful.",
    });
    const suspects = detectSuspectedMisconceptions({
      resourceId: RESOURCE_ID,
      suspectedFromAssessment: assessment.suspectedMisconceptions,
    });
    expect(suspects).toHaveLength(0);
  });
});

describe("confirmMisconception", () => {
  it("requires enough learner evidence to move from Suspected to Confirmed", () => {
    const { suspects } = suspectedFromAmbiguousAnswer();
    const result = confirmMisconception({
      suspected: suspects[0]!,
      clarificationResponse: "Same thing.",
    });
    expect(result.confirmed).toBe(false);
    expect(result.record.state).toBe(MisconceptionState.ReadyToExplore);
  });

  it("does not confirm when the learner retracts the original framing", () => {
    const { suspects } = suspectedFromAmbiguousAnswer();
    const result = confirmMisconception({
      suspected: suspects[0]!,
      clarificationResponse:
        "Actually you're right — I mixed them up. I shouldn't have called those the same.",
    });
    expect(result.confirmed).toBe(false);
    expect(result.record.state).toBe(MisconceptionState.ReadyToExplore);
  });

  it("confirms when the learner restates the mistake in their own words", () => {
    const { suspects } = suspectedFromAmbiguousAnswer();
    const result = confirmMisconception({
      suspected: suspects[0]!,
      clarificationResponse:
        "Yeah for merge sort both upper bound and lower bound are n log n, so Theta and O really do say the same thing here.",
    });
    expect(result.confirmed).toBe(true);
    expect(result.record.state).toBe(MisconceptionState.InMotion);
  });
});

describe("misconception lifecycle", () => {
  function confirmedRecord(): ConfirmedMisconceptionRecord {
    const { suspects } = suspectedFromAmbiguousAnswer();
    const result = confirmMisconception({
      suspected: suspects[0]!,
      clarificationResponse:
        "Yeah for merge sort both upper bound and lower bound are n log n, so Theta and O really do say the same thing here.",
    });
    if (!result.confirmed) throw new Error("expected confirmation");
    return result.record as ConfirmedMisconceptionRecord;
  }

  it("moves InMotion → Reframed → Resolved with supporting evidence", () => {
    const inMotion = confirmedRecord();
    const reframed = advanceMisconceptionState({
      record: inMotion,
      to: MisconceptionState.Reframed,
      supportingEvidence:
        "I see now: O is just an upper bound, while Θ also requires a matching lower bound. So calling something Θ is a stronger claim.",
    });
    expect(reframed.state).toBe(MisconceptionState.Reframed);

    const resolved = advanceMisconceptionState({
      record: reframed,
      to: MisconceptionState.Resolved,
      supportingEvidence:
        "For insertion sort worst-case I'd say O(n^2) because I haven't argued the lower bound, even though it happens to be Θ(n^2).",
    });
    expect(resolved.state).toBe(MisconceptionState.Resolved);
  });

  it("blocks Reframed without enough learner evidence", () => {
    const inMotion = confirmedRecord();
    expect(() =>
      advanceMisconceptionState({
        record: inMotion,
        to: MisconceptionState.Reframed,
        supportingEvidence: "ok",
      }),
    ).toThrow(/requires learner evidence/);
  });

  it("rejects illegal transitions", () => {
    const inMotion = confirmedRecord();
    expect(() =>
      advanceMisconceptionState({
        record: inMotion,
        to: MisconceptionState.Resolved,
        supportingEvidence:
          "I get it now and won't conflate Θ with O anymore in any context whatsoever.",
      }),
    ).toThrow(/Cannot move misconception/);
  });
});

describe("misconception → learning gap and repair activities", () => {
  it("builds a Learning Gap that explains the misconception in outcome terms", () => {
    const { suspects } = suspectedFromAmbiguousAnswer();
    const confirmed = confirmMisconception({
      suspected: suspects[0]!,
      clarificationResponse:
        "Yeah for merge sort both upper bound and lower bound are n log n, so Theta and O really do say the same thing here.",
    });
    if (!confirmed.confirmed) throw new Error("expected confirmation");
    const gap = buildMisconceptionLearningGap({
      resourceId: RESOURCE_ID,
      primaryOutcomeLabel: PRIMARY_OUTCOME,
      misconception: confirmed.record as ConfirmedMisconceptionRecord,
    });
    expect(gap.kind).toBe("coverage");
    expect(gap.outcomeTie).toContain(PRIMARY_OUTCOME);
  });

  it("builds positively framed repair queue items", () => {
    const { assessment } = suspectedFromAmbiguousAnswer();
    const queueItems = buildRepairQueueItems({
      resourceId: RESOURCE_ID,
      misconceptionId: "m1",
      repairActivities: assessment.repairActivities,
    });
    expect(queueItems.length).toBeGreaterThan(0);
    for (const item of queueItems) {
      expect(item.kind).toBe("repair");
      expect(item.status).toBe("ready");
      expect(item.summary).toMatch(/cleaner mental model/);
      expect(item.summary).not.toMatch(/fail|wrong|error/i);
    }
  });
});
