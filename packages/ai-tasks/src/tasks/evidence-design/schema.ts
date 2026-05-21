export interface RubricPreviewItem {
  criterion: string;
  whatGoodLooksLike: string;
}

export interface ConversationTurn {
  prompt: string;
  purpose: string;
}

export interface EvidenceConversationPlan {
  turns: ConversationTurn[];
}

export interface CreationChallenge {
  description: string;
  payoff: string;
}

export interface EvidenceDesignOutput {
  rubricPreview: RubricPreviewItem[];
  reflectionPrompt: string;
  evidenceConversationPlan: EvidenceConversationPlan;
  creationChallenge: CreationChallenge;
}

export function parseEvidenceDesign(raw: unknown): EvidenceDesignOutput {
  if (!raw || typeof raw !== "object") throw new Error("Invalid output: not an object");
  const obj = raw as Record<string, unknown>;

  if (!Array.isArray(obj["rubricPreview"]) || obj["rubricPreview"].length === 0) {
    throw new Error("Invalid output: rubricPreview must be a non-empty array");
  }
  if (typeof obj["reflectionPrompt"] !== "string" || obj["reflectionPrompt"].length === 0) {
    throw new Error("Invalid output: reflectionPrompt must be a non-empty string");
  }

  const rubricPreview: RubricPreviewItem[] = (obj["rubricPreview"] as unknown[]).map((item, i) => {
    const r = item as Record<string, unknown>;
    if (typeof r["criterion"] !== "string" || typeof r["whatGoodLooksLike"] !== "string") {
      throw new Error(`Invalid rubric item at index ${i}`);
    }
    return { criterion: r["criterion"], whatGoodLooksLike: r["whatGoodLooksLike"] };
  });

  const planRaw = obj["evidenceConversationPlan"] as Record<string, unknown> | undefined;
  if (!planRaw || !Array.isArray(planRaw["turns"]) || planRaw["turns"].length === 0) {
    throw new Error("Invalid output: evidenceConversationPlan.turns must be a non-empty array");
  }
  const turns: ConversationTurn[] = (planRaw["turns"] as unknown[]).map((t, i) => {
    const turn = t as Record<string, unknown>;
    if (typeof turn["prompt"] !== "string" || typeof turn["purpose"] !== "string") {
      throw new Error(`Invalid conversation turn at index ${i}`);
    }
    return { prompt: turn["prompt"], purpose: turn["purpose"] };
  });

  const challengeRaw = obj["creationChallenge"] as Record<string, unknown> | undefined;
  if (
    !challengeRaw ||
    typeof challengeRaw["description"] !== "string" ||
    challengeRaw["description"].length === 0 ||
    typeof challengeRaw["payoff"] !== "string" ||
    challengeRaw["payoff"].length === 0
  ) {
    throw new Error("Invalid output: creationChallenge missing description or payoff");
  }

  return {
    rubricPreview,
    reflectionPrompt: obj["reflectionPrompt"] as string,
    evidenceConversationPlan: { turns },
    creationChallenge: {
      description: challengeRaw["description"],
      payoff: challengeRaw["payoff"],
    },
  };
}
