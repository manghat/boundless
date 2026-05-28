export type ProjectionUpdateKind =
  | "learning-resource"
  | "outcome-candidates"
  | "resource-fit";

export interface ProjectionUpdate {
  readonly projection: ProjectionUpdateKind;
  readonly key: string;
  readonly resourceId: string;
  readonly outcomeId: string | null;
  readonly projectionVersion: number;
  readonly updatedAt: string;
}

export function applyProjectionUpdateVersion(
  versions: Map<string, number>,
  update: ProjectionUpdate,
): boolean {
  const previous = versions.get(update.key) ?? 0;
  if (update.projectionVersion <= previous) return false;
  versions.set(update.key, update.projectionVersion);
  return true;
}

export function formatSseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

type EventSourceLike = {
  onerror: (() => void) | null;
  addEventListener(type: string, listener: (event: MessageEvent<string>) => void): void;
  close(): void;
};

type EventSourceConstructor = new (url: string) => EventSourceLike;

export interface ProjectionUpdateSubscriptionOptions {
  readonly url: string;
  readonly onUpdate: (update: ProjectionUpdate) => void;
  readonly onUnavailable?: (reason: "unavailable" | "disconnected") => void;
  readonly EventSourceCtor?: EventSourceConstructor | null;
}

export interface ProjectionUpdateSubscription {
  close(): void;
}

export function subscribeToProjectionUpdates(
  options: ProjectionUpdateSubscriptionOptions,
): ProjectionUpdateSubscription {
  const EventSourceImpl =
    options.EventSourceCtor === undefined
      ? typeof EventSource === "undefined"
        ? null
        : EventSource
      : options.EventSourceCtor;

  if (!EventSourceImpl) {
    options.onUnavailable?.("unavailable");
    return { close() {} };
  }

  const source = new EventSourceImpl(options.url);
  source.addEventListener("projection-update", (event) => {
    try {
      options.onUpdate(JSON.parse(event.data) as ProjectionUpdate);
    } catch {
      // Ignore malformed push payloads. Polling remains the source of recovery.
    }
  });
  source.onerror = () => {
    options.onUnavailable?.("disconnected");
    source.close();
  };

  return {
    close() {
      source.close();
    },
  };
}
