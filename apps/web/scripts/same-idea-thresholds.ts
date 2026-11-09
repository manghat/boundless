/**
 * Embeds the labelled Same Idea pairs with the embedding model in use and
 * writes their cosine similarities next to the fixture, then prints the
 * floor they yield and how each kind of pair scores. Re-run when the pairs or
 * the embedding model change, and set `SAME_IDEA_FLOOR` to what it prints.
 *
 *   bun --conditions=react-server --env-file=.env.local scripts/same-idea-thresholds.ts
 *
 * Needs only GEMINI_API_KEY (one embedding call, a fraction of a cent); it
 * never touches a database.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { embedIdeas } from "@/lib/ai/same-idea";
import { tutor } from "@/lib/ai/tutor";
import { SAME_IDEA_PAIRS } from "@/lib/learning/fixtures/same-idea-pairs";
import { SAME_IDEA_RECALL, chooseSameIdeaFloor, cosine } from "@/lib/learning/same-idea";

const texts = new Map<string, { label: string; definition: string }>();
for (const p of SAME_IDEA_PAIRS) for (const [label, definition] of [p.a, p.b]) texts.set(`${label}\n${definition}`, { label, definition });
const keys = [...texts.keys()];
const { embeddings, model, call } = await embedIdeas(keys.map((k) => texts.get(k)!));
const vector = new Map(keys.map((k, i) => [k, { model, vector: embeddings[i]! }]));

const similarities = SAME_IDEA_PAIRS.map((p) => {
  const s = cosine(vector.get(`${p.a[0]}\n${p.a[1]}`)!, vector.get(`${p.b[0]}\n${p.b[1]}`)!);
  return Math.round(s * 10000) / 10000;
});
writeFileSync(
  join(import.meta.dirname, "../lib/learning/fixtures/same-idea-similarities.json"),
  JSON.stringify({ model: tutor().embeddingId, similarities }, null, 1) + "\n",
);

const scored = SAME_IDEA_PAIRS.map((p, i) => ({ ...p, similarity: similarities[i]! }));
const floor = chooseSameIdeaFloor(scored, SAME_IDEA_RECALL);
console.log(`${keys.length} ideas embedded with ${tutor().embeddingId} (${call.inputTokens} tokens)`);
console.log(`floor for recall ${SAME_IDEA_RECALL}: ${floor}`);
const kinds = [...new Set(scored.map((p) => p.kind))];
for (const kind of kinds) {
  const s = scored.filter((p) => p.kind === kind).map((p) => p.similarity);
  const above = s.filter((x) => x >= floor).length;
  console.log(`${kind.padEnd(13)} n=${String(s.length).padStart(2)} min=${Math.min(...s).toFixed(3)} max=${Math.max(...s).toFixed(3)} sent to model=${above}`);
}
