import "server-only";

/**
 * In-flight AI generations, shared per key (e.g. "understand:res_123").
 *
 * A second request for the same key — a refresh mid-stream, React strict-mode
 * double mounts, two tabs — joins the running generation and replays what has
 * streamed so far instead of paying for a duplicate model call. Entries live
 * until the generation finishes; after that the persisted result is served.
 *
 * Process-local by design: good for one server. Across serverless instances a
 * duplicate is possible but harmless (last write wins with equivalent output).
 */
type Entry = { chunks: string[]; done: boolean; failed: boolean; listeners: Set<() => void> };

const globalForInflight = globalThis as unknown as { __broadlyInflight?: Map<string, Entry> };
const inflight = (globalForInflight.__broadlyInflight ??= new Map());

export function isInflight(key: string) {
  return inflight.has(key);
}

/**
 * Start (or join) a generation. `start` is only called when nothing is in
 * flight for `key`; `finish` (or `fail`) runs once with the finished generation and the
 * entry is removed afterwards.
 */
export function sharedTextStream(
  key: string,
  start: () => { textStream: AsyncIterable<string>; finish: () => Promise<void>; fail?: (err: unknown) => Promise<void> },
): ReadableStream<Uint8Array> {
  let entry = inflight.get(key);
  if (!entry) {
    const created: Entry = { chunks: [], done: false, failed: false, listeners: new Set() };
    entry = created;
    inflight.set(key, created);
    const notify = () => created.listeners.forEach((l) => l());
    const { textStream, finish, fail } = start();
    void (async () => {
      try {
        for await (const chunk of textStream) {
          created.chunks.push(chunk);
          notify();
        }
        await finish();
      } catch (err) {
        console.error(`generation ${key} failed`, err);
        created.failed = true;
        await fail?.(err).catch(() => {});
      } finally {
        created.done = true;
        notify();
        inflight.delete(key);
      }
    })();
  }

  const e = entry;
  const encoder = new TextEncoder();
  let sent = 0;
  let listener: (() => void) | null = null;
  return new ReadableStream<Uint8Array>({
    start(controller) {
      const pump = () => {
        while (sent < e.chunks.length) controller.enqueue(encoder.encode(e.chunks[sent++]!));
        if (e.done) {
          if (listener) e.listeners.delete(listener);
          if (e.failed) controller.error(new Error("Generation failed"));
          else controller.close();
        }
      };
      listener = pump;
      e.listeners.add(pump);
      pump();
    },
    cancel() {
      // The learner left; the generation keeps running and still persists.
      if (listener) e.listeners.delete(listener);
    },
  });
}
