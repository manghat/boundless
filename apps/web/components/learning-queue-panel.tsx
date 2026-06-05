"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Circle,
  Compass,
  Eye,
  FileText,
  Lightbulb,
  RotateCcw,
  SkipForward,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  buildLearningQueue,
  updateLearningQueueItemState,
  type LearningQueueItem,
  type LearningQueueItemKind,
} from "@/lib/learning-queue";
import type { ResourceFitOutput } from "@broadly/ai-tasks";

const KIND_LABEL: Record<LearningQueueItemKind, string> = {
  watch: "Watch",
  skip: "Skip",
  gap: "Gap",
  evidence: "Evidence",
  repair: "Repair",
  exploration: "Explore",
};

const KIND_ICON = {
  watch: Eye,
  skip: SkipForward,
  gap: Compass,
  evidence: FileText,
  repair: RotateCcw,
  exploration: Lightbulb,
} satisfies Record<LearningQueueItemKind, typeof Eye>;

export function LearningQueuePanel({
  resourceId,
  primaryOutcomeLabel,
  fit,
  extraItems = [],
}: {
  resourceId: string;
  primaryOutcomeLabel: string;
  fit: ResourceFitOutput;
  extraItems?: readonly LearningQueueItem[];
}) {
  const initialItems = useMemo(
    () => buildLearningQueue({ resourceId, primaryOutcomeLabel, fit, extraItems }),
    [extraItems, fit, primaryOutcomeLabel, resourceId],
  );
  const [items, setItems] = useState(initialItems);
  const queueIdentity = initialItems.map((item) => item.id).join("|");

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems, queueIdentity]);

  const readyCount = items.filter((item) => item.status === "ready").length;

  function setItemStatus(itemId: string, status: LearningQueueItem["status"]) {
    setItems((current) => updateLearningQueueItemState(current, itemId, status));
  }

  return (
    <section className="space-y-4" aria-labelledby="learning-queue-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 id="learning-queue-title" className="text-lg font-semibold">
            Learning Queue
          </h2>
          <p className="text-muted-foreground text-sm leading-6">
            Stable next actions for {primaryOutcomeLabel}.
          </p>
        </div>
        <Badge variant="secondary" className="text-xs">
          {readyCount} next
        </Badge>
      </div>

      <ol className="space-y-2" data-testid="learning-queue">
        {items.map((item, index) => (
          <LearningQueueRow
            key={item.id}
            item={item}
            index={index}
            onComplete={() => setItemStatus(item.id, "completed")}
            onDismiss={() => setItemStatus(item.id, "dismissed")}
          />
        ))}
      </ol>
    </section>
  );
}

function LearningQueueRow({
  item,
  index,
  onComplete,
  onDismiss,
}: {
  item: LearningQueueItem;
  index: number;
  onComplete: () => void;
  onDismiss: () => void;
}) {
  const Icon = KIND_ICON[item.kind];
  const isReady = item.status === "ready";

  return (
    <li
      data-testid="learning-queue-item"
      className={`desk-panel-muted p-3 transition-opacity ${
        isReady ? "" : "opacity-65"
      }`}
    >
      <div className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground font-mono text-xs">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="bg-background grid size-8 place-items-center rounded-md border border-border/70">
            <Icon className="size-4" aria-hidden="true" />
          </span>
        </div>

        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="text-[10px]">
              {KIND_LABEL[item.kind]}
            </Badge>
            <h3 className="text-sm font-semibold leading-5">{item.label}</h3>
            {item.confidence && (
              <span className="text-muted-foreground text-[10px] uppercase tracking-wide">
                Confidence: {item.confidence}
              </span>
            )}
          </div>
          <p className="text-sm leading-6 text-foreground/90">{item.summary}</p>
          <p className="text-muted-foreground text-xs leading-5">{item.rationale}</p>
        </div>

        <div className="flex items-center gap-1 sm:justify-end">
          {item.status === "completed" && (
            <Badge variant="secondary" className="gap-1 text-[10px]">
              <Check className="size-3" aria-hidden="true" />
              Done
            </Badge>
          )}
          {item.status === "dismissed" && (
            <Badge variant="outline" className="gap-1 text-[10px]">
              <Circle className="size-3" aria-hidden="true" />
              Dismissed
            </Badge>
          )}
          {isReady && (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="size-8 p-0"
                aria-label={`Complete ${item.label}`}
                onClick={onComplete}
              >
                <Check className="size-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="size-8 p-0"
                aria-label={`Dismiss ${item.label}`}
                onClick={onDismiss}
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}
