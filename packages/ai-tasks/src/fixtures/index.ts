import type { ResourceUnderstandingOutput } from "../tasks/resource-understanding/schema.js";
import type { OutcomeCandidateGenerationOutput } from "../tasks/outcome-candidate-generation/schema.js";
import type { OutcomeCenteredMappingOutput } from "../tasks/outcome-centered-mapping/schema.js";
import type { EvidenceDesignOutput } from "../tasks/evidence-design/schema.js";
import type { EvidenceAssessmentOutput } from "../tasks/evidence-assessment/schema.js";

import {
  resourceUnderstandingFixture,
  outcomeCandidateGenerationFixture,
  outcomeCenteredMappingFixture,
  evidenceDesignFixture,
  evidenceAssessmentFixture,
} from "./algorithms-video.js";

import {
  resourceUnderstanding as cssGridUnderstanding,
  outcomeCandidateGeneration as cssGridCandidates,
  outcomeCenteredMapping as cssGridMapping,
  evidenceDesign as cssGridEvidenceDesign,
  evidenceAssessment as cssGridEvidenceAssessment,
} from "./css-grid-article.js";

import {
  resourceUnderstanding as sqlUnderstanding,
  outcomeCandidateGeneration as sqlCandidates,
  outcomeCenteredMapping as sqlMapping,
  evidenceDesign as sqlEvidenceDesign,
  evidenceAssessment as sqlEvidenceAssessment,
} from "./sql-joins-tutorial.js";

export interface FixtureLearningResource {
  title: string;
  kind: "youtube" | "article" | "tutorial";
  outputs: {
    resourceUnderstanding: ResourceUnderstandingOutput;
    outcomeCandidateGeneration: OutcomeCandidateGenerationOutput;
    outcomeCenteredMapping: OutcomeCenteredMappingOutput;
    evidenceDesign: EvidenceDesignOutput;
    evidenceAssessment: EvidenceAssessmentOutput;
  };
}

export const FIXTURE_LEARNING_RESOURCES: FixtureLearningResource[] = [
  {
    title: "Algorithms: Asymptotic Complexity Analysis (YouTube)",
    kind: "youtube",
    outputs: {
      resourceUnderstanding: resourceUnderstandingFixture,
      outcomeCandidateGeneration: outcomeCandidateGenerationFixture,
      outcomeCenteredMapping: outcomeCenteredMappingFixture,
      evidenceDesign: evidenceDesignFixture,
      evidenceAssessment: evidenceAssessmentFixture,
    },
  },
  {
    title: "CSS Grid Layout — A Complete Guide (Article)",
    kind: "article",
    outputs: {
      resourceUnderstanding: cssGridUnderstanding,
      outcomeCandidateGeneration: cssGridCandidates,
      outcomeCenteredMapping: cssGridMapping,
      evidenceDesign: cssGridEvidenceDesign,
      evidenceAssessment: cssGridEvidenceAssessment,
    },
  },
  {
    title: "SQL Joins Explained with Visual Examples (Tutorial)",
    kind: "tutorial",
    outputs: {
      resourceUnderstanding: sqlUnderstanding,
      outcomeCandidateGeneration: sqlCandidates,
      outcomeCenteredMapping: sqlMapping,
      evidenceDesign: sqlEvidenceDesign,
      evidenceAssessment: sqlEvidenceAssessment,
    },
  },
];
