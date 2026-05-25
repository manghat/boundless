import type { ResourceUnderstandingOutput } from "../tasks/resource-understanding/schema.js";
import type { OutcomeCandidateGenerationOutput } from "../tasks/outcome-candidate-generation/schema.js";
import type { OutcomeCenteredMappingOutput } from "../tasks/outcome-centered-mapping/schema.js";
import type { EvidenceDesignOutput } from "../tasks/evidence-design/schema.js";
import type { EvidenceAssessmentOutput } from "../tasks/evidence-assessment/schema.js";

export const resourceUnderstanding: ResourceUnderstandingOutput = {
  scope:
    "An interactive tutorial on SQL join types (INNER, LEFT, RIGHT, FULL OUTER, CROSS) using Venn diagram visuals and runnable examples on a sample e-commerce schema.",
  concepts: [
    { label: "INNER JOIN", rationale: "Primary focus of the tutorial; multiple worked examples." },
    { label: "LEFT JOIN and RIGHT JOIN", rationale: "Contrasted with INNER JOIN using the same schema." },
    { label: "FULL OUTER JOIN", rationale: "Introduced with a NULL-handling example." },
    { label: "CROSS JOIN", rationale: "Briefly covered as Cartesian product with a caution note." },
    { label: "NULL handling in join results", rationale: "Explained in the context of outer join output rows." },
  ],
  candidateSegments: [
    { startSeconds: 0, endSeconds: 0, summary: "INNER JOIN — matching rows only from both tables.", confidenceSignal: "high" },
    { startSeconds: 0, endSeconds: 0, summary: "LEFT JOIN — all rows from left table, NULLs for no match.", confidenceSignal: "high" },
    { startSeconds: 0, endSeconds: 0, summary: "FULL OUTER JOIN and NULL handling.", confidenceSignal: "medium" },
    { startSeconds: 0, endSeconds: 0, summary: "CROSS JOIN and when to avoid it.", confidenceSignal: "low" },
  ],
};

export const outcomeCandidateGeneration: OutcomeCandidateGenerationOutput = {
  supported: [
    { label: "Write correct INNER JOIN and LEFT JOIN queries for a given relational schema", bloomLevel: "apply", rationale: "Both join types are explained with runnable examples on the tutorial schema." },
    { label: "Explain why outer joins return NULL values and how to handle them", bloomLevel: "understand", rationale: "NULL semantics in outer joins are explicitly covered." },
    { label: "Choose the appropriate join type for a query requirement", bloomLevel: "analyze", rationale: "The tutorial contrasts join types with the same schema, supporting comparison analysis." },
  ],
  partial: [],
  extension: [
    { label: "Optimize join performance on large tables using index strategy", bloomLevel: "evaluate", coverageGap: "The tutorial covers correctness only; query planning and index strategy are out of scope." },
  ],
};

export const outcomeCenteredMapping: OutcomeCenteredMappingOutput = {
  ontologyNodes: [
    { id: "s1", label: "SQL Joins", description: "Operations that combine rows from two or more tables." },
    { id: "s2", label: "INNER JOIN", description: "Returns rows with matching values in both tables." },
    { id: "s3", label: "LEFT JOIN", description: "Returns all rows from left table; NULLs for no match on right." },
    { id: "s4", label: "RIGHT JOIN", description: "Mirror of LEFT JOIN with table sides reversed." },
    { id: "s5", label: "FULL OUTER JOIN", description: "Returns all rows from both tables; NULLs where no match." },
    { id: "s6", label: "NULL Handling", description: "How to work with NULL values in join output." },
    { id: "s7", label: "Query Performance", description: "Execution plans, indexes, and join optimization." },
  ],
  ontologyEdges: [
    { fromNodeId: "s2", toNodeId: "s1", relationshipType: "part-of", rationale: "INNER JOIN is the most common join type.", confidenceSignal: "high" },
    { fromNodeId: "s3", toNodeId: "s1", relationshipType: "part-of", rationale: "LEFT JOIN is a core outer join variant.", confidenceSignal: "high" },
    { fromNodeId: "s4", toNodeId: "s1", relationshipType: "part-of", rationale: "RIGHT JOIN is the symmetric counterpart to LEFT.", confidenceSignal: "high" },
    { fromNodeId: "s5", toNodeId: "s1", relationshipType: "part-of", rationale: "FULL OUTER JOIN unifies all rows.", confidenceSignal: "high" },
    { fromNodeId: "s6", toNodeId: "s5", relationshipType: "supports", rationale: "NULL handling is essential to interpret outer join output.", confidenceSignal: "high" },
    { fromNodeId: "s7", toNodeId: "s1", relationshipType: "next-level", rationale: "Performance optimization builds on correct join understanding.", confidenceSignal: "medium" },
    { fromNodeId: "s1", toNodeId: "s7", relationshipType: "leaves-gap", rationale: "The tutorial does not cover execution plans or indexes.", confidenceSignal: "high" },
  ],
  learningGaps: [
    { kind: "coverage", label: "SQL CROSS JOIN use cases and hazards", rationale: "CROSS JOIN is only briefly mentioned with a caution; no worked examples." },
    { kind: "evidence", label: "Write a multi-join query combining three or more tables", rationale: "All tutorial examples join exactly two tables." },
    { kind: "next-level", label: "Understand query execution plans and index impact on joins", rationale: "Out of scope for this tutorial." },
  ],
  resourceFit: { level: "high", rationale: "All five join types are covered with runnable examples on a consistent schema, directly serving the selected outcome." },
  queueItems: [
    { kind: "segment", label: "INNER JOIN worked example" },
    { kind: "segment", label: "LEFT JOIN vs INNER JOIN comparison" },
    { kind: "evidence", label: "Write a query to find customers with no orders using LEFT JOIN" },
    { kind: "gap", label: "Multi-table join practice — exploration pocket" },
  ],
};

export const evidenceDesign: EvidenceDesignOutput = {
  rubricPreview: [
    { criterion: "Correct join type selection", whatGoodLooksLike: "Uses LEFT JOIN (not INNER JOIN) to include customers with no orders." },
    { criterion: "NULL awareness", whatGoodLooksLike: "Filters or surfaces NULLs intentionally rather than ignoring them." },
    { criterion: "Query readability", whatGoodLooksLike: "Table aliases and consistent formatting make the query intent clear." },
  ],
  reflectionPrompt:
    "Think of a question you'd want to answer from two related tables. Write the SQL query and explain which join type you chose and why.",
  evidenceConversationPlan: {
    turns: [
      { prompt: "What's the difference between an INNER JOIN and a LEFT JOIN — when would you use each?", purpose: "Assess understand-level contrast between the two most common join types." },
      { prompt: "Write a query to list all products and their order counts, including products that have never been ordered.", purpose: "Test apply-level LEFT JOIN usage with aggregation." },
      { prompt: "If your LEFT JOIN query returns unexpected NULLs in a column you expected to always have a value, what would you check first?", purpose: "Probe debugging intuition around join semantics and NULL propagation." },
    ],
  },
  creationChallenge: {
    description:
      "Given a simple schema (customers, orders, products), write three queries: one that finds customers with at least one order, one that finds customers with no orders, and one that shows every product alongside its total revenue (including zero-revenue products).",
    payoff:
      "These three queries cover the most common join patterns you'll encounter in real work. Getting them right means you can answer most business questions from relational data confidently.",
  },
};

export const evidenceAssessment: EvidenceAssessmentOutput = {
  assessment:
    "The learner correctly used LEFT JOIN for the no-orders query and handled the NULL check with IS NULL in the WHERE clause. The revenue query used INNER JOIN, which excludes zero-revenue products — the opposite of what was asked.",
  evidenceCoverage:
    "Demonstrates correct LEFT JOIN usage for the exclusion pattern. The INNER JOIN mistake in the revenue query shows the apply-level distinction between join types is partially understood but not yet reliable.",
  suspectedMisconceptions: [
    { description: "The learner may default to INNER JOIN as the 'normal' join and reach for LEFT JOIN only when they explicitly think about missing rows.", recommendedClarification: "Ask the learner to re-read the revenue query requirement and identify which rows an INNER JOIN would silently drop." },
  ],
  repairActivities: [
    { label: "Trace through the revenue query with sample data that includes a zero-revenue product", rationale: "Making the dropped rows visible is the fastest way to build the correct mental model." },
  ],
  progressUpdateProposal: {
    proposedState: "developing",
    rationale: "LEFT JOIN for exclusion is solid. Consistent apply-level selection across both query types is not yet demonstrated.",
    confidenceSignal: "medium",
  },
};
