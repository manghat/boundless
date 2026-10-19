/**
 * Normalises whatever the map is handed — complete, or a half-streamed plan —
 * into something safe to lay out: unique ids, one goal, edges whose ends exist.
 */
import type { MapEdge, MapNode, RelationshipType } from "@/lib/learning/schemas";

export type CleanEdge = { key: string; from: string; to: string; type: RelationshipType };

export type CleanMap = {
  nodes: MapNode[];
  edges: CleanEdge[];
  byId: Map<string, MapNode>;
  neighbours: Map<string, Set<string>>;
  /** Changes whenever the structure (not the learner's progress) changes. */
  signature: string;
};

const REL_TYPES: ReadonlySet<string> = new Set(["prerequisite", "part-of", "supports", "adjacent-to", "next-level"]);

export function cleanMap(nodes: readonly Partial<MapNode>[] | undefined, edges: readonly Partial<MapEdge>[] | undefined): CleanMap {
  const byId = new Map<string, MapNode>();
  let goalSeen = false;
  for (const raw of nodes ?? []) {
    if (!raw || typeof raw.id !== "string" || !raw.id || byId.has(raw.id)) continue;
    let role = raw.role ?? "core";
    if (role === "goal") {
      if (goalSeen) role = "core";
      goalSeen = true;
    }
    byId.set(raw.id, {
      id: raw.id,
      label: typeof raw.label === "string" ? raw.label : "",
      description: typeof raw.description === "string" ? raw.description : "",
      role,
      bloom: raw.bloom ?? "understand",
      coverage: raw.coverage ?? "covered",
    });
  }

  const out: CleanEdge[] = [];
  const seen = new Set<string>();
  const neighbours = new Map<string, Set<string>>();
  for (const raw of edges ?? []) {
    if (!raw || !raw.from || !raw.to || raw.from === raw.to) continue;
    if (!byId.has(raw.from) || !byId.has(raw.to)) continue;
    const type = raw.type && REL_TYPES.has(raw.type) ? raw.type : "supports";
    const key = `${raw.from}>${raw.to}>${type}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ key, from: raw.from, to: raw.to, type });
    (neighbours.get(raw.from) ?? neighbours.set(raw.from, new Set()).get(raw.from)!).add(raw.to);
    (neighbours.get(raw.to) ?? neighbours.set(raw.to, new Set()).get(raw.to)!).add(raw.from);
  }

  const list = [...byId.values()];
  const signature = list.map((n) => `${n.id}:${n.role}:${n.label}`).join("|") + "#" + out.map((e) => e.key).join("|");
  return { nodes: list, edges: out, byId, neighbours, signature };
}
