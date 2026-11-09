/**
 * The launch seed (spec #317, settled in #299 and #324). Understands every
 * video in the seed corpus (`lib/learning/fixtures/seed-corpus.json`: machine
 * learning, biology and career) as the owner, 4 at a time, inside the spending
 * caps, then builds Common Ground once with no pair limit, and prints a report.
 *
 *   SEED_DATABASE_URL=… bun --conditions=react-server --env-file=.env.local scripts/seed.ts [--limit 5]
 *   SEED_DATABASE_URL=… bun … scripts/seed.ts --copy-from <database url>
 *   SEED_DATABASE_URL=… bun … scripts/seed.ts --rebuild
 *
 * The database is named explicitly, never taken from DATABASE_URL. The owner
 * is `--owner <email>`, or the first of BROADLY_OWNER_EMAILS, and must have
 * signed in to that database once.
 *
 * - **Resumable.** A video the owner holds ready is skipped, so rerunning
 *   after an interruption carries on. The seed's start is stored on its first
 *   run, so a rerun's caps count the whole seed's spend.
 * - **Caps** (lib/learning/seed.ts, read from `ai_usage` since the seed
 *   started, each call priced on its own date): a video estimated above $0.30
 *   from its length is skipped and listed; after 30 videos the run stops if
 *   spend projects above $52 for the corpus; nothing new starts once spend
 *   reaches $57 (videos in flight finish), then the build runs on what was
 *   understood, keeping the total under $60. Expected: about $44–47.
 * - **`--copy-from <database url>`** copies each video's ready understanding
 *   (and model id) from that database into the owner's rows through the same
 *   save path, with no understand calls, then builds.
 * - Saves pass no `onFirstUnderstood`, so they schedule no `after()` rebuild:
 *   the seed builds once, at the end, with no pair limit.
 * - **`--rebuild`** only builds Common Ground.
 * - **`--limit <n>`** takes the first n corpus videos: a trial run.
 *
 * Spends real Gemini calls (understandings as `understand` usage under the
 * owner; the build as `common-ground` usage). Needs every migration applied.
 */
import { parseArgs } from "node:util";
import { and, asc, eq, isNotNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/lib/db/schema";
import corpus from "@/lib/learning/fixtures/seed-corpus.json";
import { runSeed, SEED_CAPS, seedSpend, seedVideos, type SeedCopy, type SeedDeps, type SeedReport } from "@/lib/learning/seed";

const { values: args } = parseArgs({
  options: {
    rebuild: { type: "boolean" },
    "copy-from": { type: "string" },
    owner: { type: "string" },
    limit: { type: "string" },
  },
});
const databaseUrl = process.env.SEED_DATABASE_URL;

if (!databaseUrl) {
  console.error("SEED_DATABASE_URL is not set: name the database to seed explicitly.");
  process.exit(1);
}
if (!process.env.GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY is not set (run with --env-file=.env.local).");
  process.exit(1);
}
if (args["copy-from"] === databaseUrl) {
  console.error("--copy-from names the database being seeded.");
  process.exit(1);
}

// The service's handle reads DATABASE_URL when first imported: point it at the seed database first.
process.env.DATABASE_URL = databaseUrl;
const { db } = await import("@/lib/db");
const service = await import("@/lib/learning/service");
const { understandVideo } = await import("@/lib/ai/understand");
const { commonGroundOps } = await import("@/lib/ai/common-ground");
const { rebuildCommonGround } = await import("@/lib/learning/common-ground-store");
const { seedStart, seedUsage } = await import("@/lib/learning/seed-store");
const { canonicalYouTubeUrl } = await import("@/lib/learning/youtube");

const host = new URL(databaseUrl).host;
const money = (n: number) => `$${n.toFixed(2)}`;

async function rebuild() {
  console.log(`Building Common Ground on ${host} …`);
  const started = Date.now();
  const r = await rebuildCommonGround(db, commonGroundOps(), { seed: true });
  console.log(
    [
      `Rebuild ${r.rebuildId} finished in ${Math.round((Date.now() - started) / 1000)}s.`,
      `  video concepts:   ${r.concepts}`,
      `  embedded:         ${r.embedded}`,
      `  pairs judged:     ${r.pairsJudged}`,
      `  Common Ideas:     ${r.commonIdeas}`,
      `  flagged:          ${r.flagged}`,
    ].join("\n"),
  );
  return r;
}

async function ownerId(): Promise<string> {
  const email = (args.owner ?? process.env.BROADLY_OWNER_EMAILS?.split(",")[0] ?? "").trim().toLowerCase();
  if (!email) throw new Error("No owner: pass --owner <email> or set BROADLY_OWNER_EMAILS.");
  const [row] = await db.select({ id: schema.user.id }).from(schema.user).where(eq(schema.user.email, email));
  if (!row) throw new Error(`${email} has no account on ${host}: sign in there once first.`);
  return row.id;
}

function printReport(report: SeedReport) {
  const lines = [
    "",
    "Seed report",
    `  understood:       ${report.understood.length}`,
    `  copied:           ${report.copied.length}`,
    `  already ready:    ${report.alreadyReady.length}`,
    `  skipped:          ${report.skipped.length}`,
    ...report.skipped.map((s) => `    ${s.youtubeId}: ${s.reason}`),
    `  failed:           ${report.failed.length} (a rerun retries them)`,
    ...report.failed.map((f) => `    ${f.youtubeId}: ${f.error}`),
    `  not started:      ${report.notStarted}`,
    `  seed spend:       ${money(report.spend)} before the build (stops at ${money(SEED_CAPS.hardStop)}, total under ${money(SEED_CAPS.total)})`,
  ];
  if (report.stop?.reason === "early-check")
    lines.push(
      `  STOPPED by the early check: ${money(report.stop.spend)} so far projects to ${money(report.stop.projected)} (line ${money(SEED_CAPS.projectedCorpus)}). Nothing was built.`,
    );
  if (report.stop?.reason === "hard-stop") lines.push(`  STOPPED at the ${money(SEED_CAPS.hardStop)} line; building on what was understood.`);
  console.log(lines.join("\n"));
}

const sourceSql = args["copy-from"] ? postgres(args["copy-from"], { max: 2, prepare: false, onnotice: () => {} }) : null;
try {
  if (args.rebuild) {
    await rebuild();
  } else {
    const owner = await ownerId();
    const limit = args.limit ? Number(args.limit) : undefined;
    const videos = seedVideos(corpus).slice(0, limit);
    const source = sourceSql ? drizzle(sourceSql, { schema }) : null;
    // Copying spends nothing, so it needs no seed start for the caps.
    const since = source ? new Date() : await seedStart(db, owner);
    console.log(
      `${source ? "Copying" : "Understanding"} ${videos.length} videos on ${host} as the owner` +
        (source ? ` from ${new URL(args["copy-from"]!).host}` : `, seed started ${since.toISOString()}`) +
        " …",
    );

    const deps: SeedDeps = {
      prepare: async (v) => {
        const resource = await service.importResource(owner, canonicalYouTubeUrl(v.youtubeId));
        return resource.status === "ready" ? { ready: true } : { ready: false, resourceId: resource.id };
      },
      understand: async (v, resourceId) => {
        const resource = await service.getResource(owner, resourceId);
        await service.markUnderstanding(resourceId, "understanding");
        let recorded: PromiseLike<void> = Promise.resolve();
        const run = understandVideo(resource, (call) => {
          recorded = service.recordAiCall(owner, "understand", call);
        });
        try {
          await run.consume();
          await service.saveUnderstanding(owner, resourceId, await run.understanding(), run.model);
          console.log(`  understood ${v.youtubeId}  ${v.title}`);
        } catch (err) {
          await service.markUnderstanding(resourceId, "failed", { error: err instanceof Error ? err.message : String(err) });
          throw err;
        } finally {
          // The usage row lands before the next cap check reads it.
          await recorded;
        }
      },
      usage: () => seedUsage(db, owner, since),
      now: () => new Date(),
      log: (line) => console.log(line),
      ...(source && {
        source: async (v: { youtubeId: string }): Promise<SeedCopy | null> => {
          const [row] = await source
            .select({ understanding: schema.resources.understanding, model: schema.resources.model })
            .from(schema.resources)
            .where(
              and(
                eq(schema.resources.provider, "youtube"),
                eq(schema.resources.externalId, v.youtubeId),
                eq(schema.resources.status, "ready"),
                isNotNull(schema.resources.understanding),
              ),
            )
            .orderBy(asc(schema.resources.createdAt))
            .limit(1);
          return row?.understanding && row.model ? { understanding: row.understanding, model: row.model } : null;
        },
        save: async (v: { youtubeId: string; title: string }, resourceId: string, copy: SeedCopy) => {
          await service.saveUnderstanding(owner, resourceId, copy.understanding, copy.model);
          console.log(`  copied ${v.youtubeId}  ${v.title}`);
        },
      }),
    };

    const report = await runSeed(videos, deps);
    printReport(report);
    if (report.stop?.reason === "early-check") {
      process.exitCode = 1;
    } else {
      const built = await rebuild();
      const total = source ? 0 : seedSpend(await seedUsage(db, owner, since)).spend;
      console.log(`\nCommon Ideas: ${built.commonIdeas}, flagged: ${built.flagged}.${source ? "" : ` Seed total: ${money(total)}.`}`);
    }
  }
} finally {
  await sourceSql?.end();
  await (db.$client as unknown as { end: () => Promise<void> }).end();
}
