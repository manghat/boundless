import { describe, expect, it } from "vitest";
import { MisconceptionState, ProgressState } from "@broadly/domain";
import {
  ProgressSignalKind,
  WeakContextSignalKind,
  compareGuidanceQuality,
  createLearnerSignalLog,
  hashLearnerText,
  recordProgressSignal,
  recordWeakContextSignal,
  recordsExposedAsReusableLearningIntelligence,
  scoreGuidanceQuality,
  type LearnerSignalLog,
} from "@/lib/learner-signals";

const LEARNER_ID = "learner-1";

let counter = 0;
function ctx() {
  counter += 1;
  return { recordedAt: "2026-05-28T00:00:00.000Z", recordId: `sig-${counter}` };
}

function loopThroughGuidance(): LearnerSignalLog {
  let log = createLearnerSignalLog(LEARNER_ID);
  log = recordProgressSignal(
    log,
    {
      kind: ProgressSignalKind.OutcomeSelected,
      outcomeId: "out-1",
      resourceId: "res-1",
    },
    ctx(),
  );
  log = recordProgressSignal(
    log,
    {
      kind: ProgressSignalKind.OutcomeRefined,
      outcomeId: "out-1",
      refinementId: "ref-1",
    },
    ctx(),
  );
  log = recordProgressSignal(
    log,
    {
      kind: ProgressSignalKind.GapMarkedRelevant,
      gapId: "gap-1",
      outcomeId: "out-1",
    },
    ctx(),
  );
  log = recordProgressSignal(
    log,
    {
      kind: ProgressSignalKind.EvidenceCompleted,
      evidenceId: "ev-1",
      outcomeId: "out-1",
      evidenceTextHash: hashLearnerText("learner reflection prose"),
    },
    ctx(),
  );
  log = recordProgressSignal(
    log,
    {
      kind: ProgressSignalKind.RepairActivityAccepted,
      repairActivityId: "rep-1",
      misconceptionId: "mc-1",
    },
    ctx(),
  );
  log = recordProgressSignal(
    log,
    {
      kind: ProgressSignalKind.ProgressUpdateConfirmed,
      outcomeId: "out-1",
      proposedState: ProgressState.Developing,
      misconceptionState: MisconceptionState.Reframed,
    },
    ctx(),
  );
  return log;
}

describe("learner signals — progress capture", () => {
  it("records each Progress Signal kind from the First Learning Loop", () => {
    const log = loopThroughGuidance();
    const kinds = log.records
      .filter((record) => record.signalClass === "progress")
      .map((record) => record.payload.kind);
    expect(kinds).toEqual([
      ProgressSignalKind.OutcomeSelected,
      ProgressSignalKind.OutcomeRefined,
      ProgressSignalKind.GapMarkedRelevant,
      ProgressSignalKind.EvidenceCompleted,
      ProgressSignalKind.RepairActivityAccepted,
      ProgressSignalKind.ProgressUpdateConfirmed,
    ]);
  });

  it("never stores raw learner work in evidence-completed signals — only a hash", () => {
    const log = loopThroughGuidance();
    const evidenceRecords = log.records.filter(
      (record) =>
        record.signalClass === "progress" &&
        record.payload.kind === ProgressSignalKind.EvidenceCompleted,
    );
    expect(evidenceRecords).toHaveLength(1);
    const json = JSON.stringify(evidenceRecords[0]);
    expect(json).not.toContain("learner reflection prose");
    expect(json).toMatch(/sha-fnv1a:[0-9a-f]{8}/);
  });
});

describe("learner signals — weak context separation", () => {
  it("classifies watch time, clicks, opens, and queue views as weak-context signals", () => {
    let log = createLearnerSignalLog(LEARNER_ID);
    log = recordWeakContextSignal(
      log,
      { kind: WeakContextSignalKind.WatchTime, resourceId: "res-1", seconds: 240 },
      ctx(),
    );
    log = recordWeakContextSignal(
      log,
      { kind: WeakContextSignalKind.Click, target: "learning-queue:item-1" },
      ctx(),
    );
    log = recordWeakContextSignal(
      log,
      { kind: WeakContextSignalKind.Open, target: "evidence-design-panel" },
      ctx(),
    );
    log = recordWeakContextSignal(
      log,
      { kind: WeakContextSignalKind.QueueItemViewed, itemId: "q-1" },
      ctx(),
    );

    const score = scoreGuidanceQuality(log);
    expect(score.progressSignalCount).toBe(0);
    expect(score.weakContextSignalCount).toBe(4);
    expect(score.progressSignalDensity).toBe(0);
  });
});

describe("learner signals — privacy", () => {
  it("marks every record as private and not Reusable Learning Intelligence by default", () => {
    let log = loopThroughGuidance();
    log = recordWeakContextSignal(
      log,
      { kind: WeakContextSignalKind.WatchTime, resourceId: "res-1", seconds: 120 },
      ctx(),
    );
    for (const record of log.records) {
      expect(record.workspaceVisibility).toBe("private");
      expect(record.reusableLearningIntelligence).toBe(false);
    }
    expect(recordsExposedAsReusableLearningIntelligence(log)).toEqual([]);
  });
});

describe("guidance quality comparison", () => {
  it("prefers the log with more Progress Signals when comparing two fixture sessions", () => {
    const richProgress = loopThroughGuidance();
    let weakOnly = createLearnerSignalLog("learner-2");
    for (let i = 0; i < 12; i += 1) {
      weakOnly = recordWeakContextSignal(
        weakOnly,
        { kind: WeakContextSignalKind.WatchTime, resourceId: "res-x", seconds: 30 },
        ctx(),
      );
    }
    weakOnly = recordProgressSignal(
      weakOnly,
      { kind: ProgressSignalKind.OutcomeSelected, outcomeId: "out-x", resourceId: "res-x" },
      ctx(),
    );

    const result = compareGuidanceQuality(richProgress, weakOnly);
    expect(result.preferred).toBe("a");
    expect(result.a.progressSignalCount).toBeGreaterThan(result.b.progressSignalCount);
    expect(result.a.progressSignalDensity).toBeGreaterThan(result.b.progressSignalDensity);
  });

  it("returns a tie when both logs share the same progress-signal shape", () => {
    const left = loopThroughGuidance();
    const right = loopThroughGuidance();
    const result = compareGuidanceQuality(left, right);
    expect(result.preferred).toBe("tie");
  });
});
