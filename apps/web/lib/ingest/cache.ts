import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import type { IngestedResource } from "./types";

// Cache lives under the OS temp dir so it works on read-only serverless
// filesystems (e.g. Vercel functions, where only /tmp is writable). It's an
// ephemeral, best-effort optimization — never required for correctness.
const CACHE_DIR = join(tmpdir(), "boundless", "youtube");

function cachePathFor(videoId: string): string {
  return join(CACHE_DIR, `${videoId}.json`);
}

export function readFromCache(videoId: string): IngestedResource | null {
  const path = cachePathFor(videoId);
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, "utf-8")) as IngestedResource;
  } catch {
    return null;
  }
}

export function writeToCache(videoId: string, resource: IngestedResource): void {
  // Caching is best-effort: a write failure must never break an import.
  try {
    if (!existsSync(CACHE_DIR)) {
      mkdirSync(CACHE_DIR, { recursive: true });
    }
    writeFileSync(cachePathFor(videoId), JSON.stringify(resource, null, 2), "utf-8");
  } catch {
    // Ignore — the resource is still returned to the caller.
  }
}
