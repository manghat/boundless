import { describe, it, expect } from "vitest";
import { CommandName } from "../commands.js";

describe("CommandName", () => {
  it("defines all learner intent commands", () => {
    expect(CommandName.ImportLearningResource).toBe("ImportLearningResource");
    expect(CommandName.SelectPrimaryOutcome).toBe("SelectPrimaryOutcome");
    expect(CommandName.CompleteLearnerCalibration).toBe("CompleteLearnerCalibration");
    expect(CommandName.RefineOutcome).toBe("RefineOutcome");
    expect(CommandName.SubmitLearningEvidence).toBe("SubmitLearningEvidence");
    expect(CommandName.AcceptProgressUpdate).toBe("AcceptProgressUpdate");
    expect(CommandName.ConfirmMapRefinement).toBe("ConfirmMapRefinement");
  });

  it("has no duplicate values", () => {
    const values = Object.values(CommandName);
    expect(new Set(values).size).toBe(values.length);
  });
});
