export type FitLevel = "low" | "medium" | "high";

export interface OntologyNode {
  id: string;
  label: string;
  description: string;
}

export interface OntologyEdge {
  fromNodeId: string;
  toNodeId: string;
  relationshipType: string;
  rationale: string;
  confidenceSignal: FitLevel;
}

export interface LearningGap {
  kind: string;
  label: string;
  rationale: string;
}

export interface ResourceFit {
  level: FitLevel;
  rationale: string;
}

export interface QueueItem {
  kind: string;
  label: string;
  segmentId?: string;
}

export interface OutcomeCenteredMappingOutput {
  ontologyNodes: OntologyNode[];
  ontologyEdges: OntologyEdge[];
  learningGaps: LearningGap[];
  resourceFit: ResourceFit;
  queueItems: QueueItem[];
}

const FIT_LEVELS: FitLevel[] = ["low", "medium", "high"];

function requireNonEmptyArray(value: unknown, name: string): unknown[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`Invalid output: ${name} must be a non-empty array`);
  }
  return value;
}

export function parseOutcomeCenteredMapping(raw: unknown): OutcomeCenteredMappingOutput {
  if (!raw || typeof raw !== "object") throw new Error("Invalid output: not an object");
  const obj = raw as Record<string, unknown>;

  const rawNodes = requireNonEmptyArray(obj["ontologyNodes"], "ontologyNodes");
  const rawEdges = requireNonEmptyArray(obj["ontologyEdges"], "ontologyEdges");
  const rawGaps = Array.isArray(obj["learningGaps"]) ? obj["learningGaps"] : [];
  requireNonEmptyArray(obj["queueItems"], "queueItems");

  const ontologyNodes: OntologyNode[] = rawNodes.map((n, i) => {
    const node = n as Record<string, unknown>;
    if (
      typeof node["id"] !== "string" ||
      typeof node["label"] !== "string" ||
      typeof node["description"] !== "string"
    ) {
      throw new Error(`Invalid ontology node at index ${i}`);
    }
    return { id: node["id"], label: node["label"], description: node["description"] };
  });

  const nodeIds = new Set(ontologyNodes.map((n) => n.id));

  const ontologyEdges: OntologyEdge[] = (rawEdges as unknown[]).map((e, i) => {
    const edge = e as Record<string, unknown>;
    if (
      typeof edge["fromNodeId"] !== "string" ||
      !nodeIds.has(edge["fromNodeId"]) ||
      typeof edge["toNodeId"] !== "string" ||
      !nodeIds.has(edge["toNodeId"]) ||
      typeof edge["relationshipType"] !== "string" ||
      edge["relationshipType"].length === 0 ||
      typeof edge["rationale"] !== "string" ||
      !FIT_LEVELS.includes(edge["confidenceSignal"] as FitLevel)
    ) {
      throw new Error(`Invalid ontology edge at index ${i}`);
    }
    return {
      fromNodeId: edge["fromNodeId"],
      toNodeId: edge["toNodeId"],
      relationshipType: edge["relationshipType"],
      rationale: edge["rationale"],
      confidenceSignal: edge["confidenceSignal"] as FitLevel,
    };
  });

  const learningGaps: LearningGap[] = (rawGaps as unknown[]).map((g, i) => {
    const gap = g as Record<string, unknown>;
    if (
      typeof gap["kind"] !== "string" ||
      typeof gap["label"] !== "string" ||
      typeof gap["rationale"] !== "string"
    ) {
      throw new Error(`Invalid learning gap at index ${i}`);
    }
    return { kind: gap["kind"], label: gap["label"], rationale: gap["rationale"] };
  });

  const fit = obj["resourceFit"] as Record<string, unknown> | undefined;
  if (!fit || !FIT_LEVELS.includes(fit["level"] as FitLevel) || typeof fit["rationale"] !== "string") {
    throw new Error("Invalid output: resourceFit missing or malformed");
  }
  const resourceFit: ResourceFit = { level: fit["level"] as FitLevel, rationale: fit["rationale"] };

  const queueItems: QueueItem[] = (obj["queueItems"] as unknown[]).map((q, i) => {
    const item = q as Record<string, unknown>;
    if (typeof item["kind"] !== "string" || typeof item["label"] !== "string") {
      throw new Error(`Invalid queue item at index ${i}`);
    }
    return {
      kind: item["kind"],
      label: item["label"],
      ...(typeof item["segmentId"] === "string" ? { segmentId: item["segmentId"] } : {}),
    };
  });

  return { ontologyNodes, ontologyEdges, learningGaps, resourceFit, queueItems };
}
