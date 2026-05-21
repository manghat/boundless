import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import type { IngestedResource } from "./types.js";

// Cache lives at project root .cache/youtube so it's gitignore-able but workspace-wide
const CACHE_DIR = join(process.cwd(), ".cache", "youtube");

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
  if (!existsSync(CACHE_DIR)) {
    mkdirSync(CACHE_DIR, { recursive: true });
  }
  writeFileSync(cachePathFor(videoId), JSON.stringify(resource, null, 2), "utf-8");
}
