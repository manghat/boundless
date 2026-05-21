import { describe, it, expect } from "vitest";
import { EventName } from "../events.js";

describe("EventName", () => {
  it("defines all durable learning facts", () => {
    expect(EventName.LearningResourceImported).toBe("LearningResourceImported");
    expect(EventName.OutcomeCandidatesGenerated).toBe("OutcomeCandidatesGenerated");
    expect(EventName.PrimaryOutcomeSelected).toBe("PrimaryOutcomeSelected");
    expect(EventName.LearnerCalibrationCompleted).toBe("LearnerCalibrationCompleted");
    expect(EventName.ResourceFitComputed).toBe("ResourceFitComputed");
    expect(EventName.LearningQueueUpdated).toBe("LearningQueueUpdated");
    expect(EventName.LearningEvidenceSubmitted).toBe("LearningEvidenceSubmitted");
    expect(EventName.EvidenceAssessed).toBe("EvidenceAssessed");
    expect(EventName.ProgressUpdateProposed).toBe("ProgressUpdateProposed");
    expect(EventName.ProgressUpdateAccepted).toBe("ProgressUpdateAccepted");
  });

  it("has no duplicate values", () => {
    const values = Object.values(EventName);
    expect(new Set(values).size).toBe(values.length);
  });
});
