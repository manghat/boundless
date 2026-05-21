export const OntologyRelationshipType = {
  Prerequisite: "prerequisite",
  PartOf: "part-of",
  AdjacentTo: "adjacent-to",
  Supports: "supports",
  LeavesGap: "leaves-gap",
  Proves: "proves",
  NextLevel: "next-level",
} as const;

export type OntologyRelationshipType =
  (typeof OntologyRelationshipType)[keyof typeof OntologyRelationshipType];
