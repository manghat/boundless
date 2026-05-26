/**
 * Minimal OpenTelemetry-shaped span boundary. The exporter is a no-op
 * structured JSON logger today; later wiring to Phoenix or any OTLP
 * collector can replace the sink without touching call sites.
 *
 * IMPORTANT: callers must NEVER pass raw learner work, transcript text,
 * AI prompts, or AI outputs through span attributes. Attributes are for
 * structural metadata (task name, model id, status, token counts, etc.).
 * The `redactionSafe` helper exists to prevent accidental large strings
 * from being attached.
 */

export type SpanStatus = "ok" | "error";

export interface SpanAttributes {
  readonly [key: string]: string | number | boolean | null | undefined;
}

export interface ActiveSpan {
  readonly traceId: string;
  readonly spanId: string;
  setAttributes(attrs: SpanAttributes): void;
  end(status: SpanStatus, attrs?: SpanAttributes): void;
}

export interface SpanSink {
  (event: SpanEvent): void;
}

export interface SpanEvent {
  readonly traceId: string;
  readonly spanId: string;
  readonly name: string;
  readonly status: SpanStatus;
  readonly startedAt: string;
  readonly endedAt: string;
  readonly durationMs: number;
  readonly attributes: SpanAttributes;
}

let defaultSink: SpanSink = (event) => {
  console.log(JSON.stringify({ ts: event.endedAt, kind: "span", ...event }));
};

export function setSpanSink(sink: SpanSink): void {
  defaultSink = sink;
}

export function startTaskSpan(name: string, attrs: SpanAttributes = {}): ActiveSpan {
  const traceId = generateId(32);
  const spanId = generateId(16);
  const startedAt = new Date();
  let attributes: SpanAttributes = { ...attrs };

  return {
    traceId,
    spanId,
    setAttributes(next) {
      attributes = { ...attributes, ...next };
    },
    end(status, endAttrs) {
      const endedAt = new Date();
      const finalAttributes = { ...attributes, ...(endAttrs ?? {}) };
      defaultSink({
        traceId,
        spanId,
        name,
        status,
        startedAt: startedAt.toISOString(),
        endedAt: endedAt.toISOString(),
        durationMs: endedAt.getTime() - startedAt.getTime(),
        attributes: finalAttributes,
      });
    },
  };
}

/**
 * Test/inspection helper — captures spans in memory instead of emitting
 * them. Returns the snapshot getter and a restore function.
 */
export function captureSpans(): {
  spans: () => readonly SpanEvent[];
  restore: () => void;
} {
  const captured: SpanEvent[] = [];
  const previous = defaultSink;
  defaultSink = (event) => captured.push(event);
  return {
    spans: () => [...captured],
    restore: () => {
      defaultSink = previous;
    },
  };
}

function generateId(byteLength: number): string {
  // 16 bytes = 32 hex chars (OTel trace id), 8 bytes = 16 hex chars (span id).
  const bytes = new Uint8Array(byteLength / 2);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Strip any value that exceeds a reasonable structural-attribute size.
 * Prevents accidentally attaching transcript text or prompt bodies.
 */
export function redactionSafe(attrs: SpanAttributes, maxStringLength = 256): SpanAttributes {
  const safe: Record<string, string | number | boolean | null | undefined> = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (typeof value === "string" && value.length > maxStringLength) {
      safe[key] = `[redacted:${value.length}chars]`;
    } else {
      safe[key] = value;
    }
  }
  return safe;
}
