"use client";

import React from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Compass,
  Play,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type ResourceSummary = {
  title: string;
  channelName: string;
  durationLabel: string;
  publishedLabel: string;
  transcriptAvailable: boolean;
  fetchedAtLabel: string;
  metadataSourceLabel: string;
  stale: boolean;
  resumed: boolean;
};

type FirstOpenedResourceLayoutProps = {
  resource: ResourceSummary;
  player: ReactNode;
  candidatesStatus: ReactNode;
  outcomeSelection: ReactNode;
  calibration: ReactNode;
  fitControl?: ReactNode;
  onImportAnother?: () => void;
};

type FitReadyResourceLayoutProps = {
  resource: ResourceSummary;
  outcomeLabel: string;
  watchValueLabel: string;
  player: ReactNode;
  segmentList: ReactNode;
  whyWorthTime: ReactNode;
  firstSegmentStartLabel?: string;
  onStartWatching?: () => void;
  snapshotNotice?: ReactNode;
  refreshFailure?: ReactNode;
  secondaryAnalysis?: ReactNode;
  onImportAnother?: () => void;
};

export function FirstOpenedResourceLayout({
  resource,
  player,
  candidatesStatus,
  outcomeSelection,
  calibration,
  fitControl,
  onImportAnother,
}: FirstOpenedResourceLayoutProps) {
  return (
    <main className="desk-shell">
      <div className="desk-page space-y-6">
        <ResourceHeader resource={resource} onImportAnother={onImportAnother} />

        <section className="desk-panel overflow-hidden" aria-labelledby="resource-title">
          <ResourceTitle resource={resource} />

          <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1fr)_20rem] sm:p-6">
            <div className="min-w-0 space-y-6" data-testid="first-opened-main">
              {player}
              <ResourceDetails resource={resource} />
            </div>

            <aside
              className="space-y-4"
              aria-label="Resource setup"
              data-testid="first-opened-setup-rail"
            >
              <div className="desk-panel-muted space-y-3 p-4">
                <div className="flex items-center gap-2">
                  <ClipboardList className="text-primary size-4" aria-hidden="true" />
                  <h2 className="font-semibold">Choose the objective for this resource</h2>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Pick the outcome this resource should serve before Broadly turns
                  the video into a focused watch plan.
                </p>
              </div>
              {candidatesStatus}
              <section className="space-y-3" aria-labelledby="watch-plan-objective">
                <div className="flex items-center gap-2">
                  <Compass className="text-primary size-4" aria-hidden="true" />
                  <h2 id="watch-plan-objective" className="text-lg font-semibold">
                    Outcome Candidates
                  </h2>
                </div>
                {outcomeSelection}
              </section>
              <section
                className="desk-panel-muted space-y-3 p-4"
                aria-labelledby="watch-plan-calibration"
              >
                <h2 id="watch-plan-calibration" className="desk-kicker">
                  Compact setup
                </h2>
                {calibration}
              </section>
              {fitControl && (
                <section
                  className="desk-panel-muted space-y-3 p-4"
                  aria-label="Resource fit action"
                >
                  {fitControl}
                </section>
              )}
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}

export function FitReadyResourceLayout({
  resource,
  outcomeLabel,
  watchValueLabel,
  player,
  segmentList,
  whyWorthTime,
  firstSegmentStartLabel,
  onStartWatching,
  snapshotNotice,
  refreshFailure,
  secondaryAnalysis,
  onImportAnother,
}: FitReadyResourceLayoutProps) {
  return (
    <main className="desk-shell">
      <div className="desk-page space-y-6">
        <ResourceHeader resource={resource} onImportAnother={onImportAnother} />

        <section className="desk-panel overflow-hidden" aria-labelledby="resource-title">
          <ResourceTitle resource={resource} />

          <div className="space-y-5 p-5 sm:p-6">
            <div className="grid gap-3 lg:grid-cols-3">
              <SummaryCard
                icon={<CheckCircle2 className="size-4" aria-hidden="true" />}
                label="Outcome"
                value={outcomeLabel}
              />
              <SummaryCard
                icon={<Compass className="size-4" aria-hidden="true" />}
                label="Watch value"
                value={watchValueLabel}
              />
              <SummaryCard
                icon={<Play className="size-4" aria-hidden="true" />}
                label="Next action"
                value={
                  firstSegmentStartLabel
                    ? `Start watching at ${firstSegmentStartLabel}`
                    : "Review the recommended segments"
                }
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
              <div className="min-w-0 space-y-6">
                {player}
                <section className="space-y-3" aria-labelledby="recommended-segments">
                  <h2 id="recommended-segments" className="text-lg font-semibold">
                    Recommended segments
                  </h2>
                  {segmentList}
                </section>
              </div>

              <aside className="space-y-4" aria-label="Watch plan review">
                <div className="desk-panel-muted space-y-3 p-4">
                  <h2 className="font-semibold">Why this is worth your time</h2>
                  <div className="text-muted-foreground text-sm leading-relaxed">
                    {whyWorthTime}
                  </div>
                  {firstSegmentStartLabel && onStartWatching && (
                    <Button
                      type="button"
                      className="w-full"
                      onClick={onStartWatching}
                    >
                      <Play className="size-4" aria-hidden="true" />
                      Start watching at {firstSegmentStartLabel}
                    </Button>
                  )}
                </div>

                {snapshotNotice && (
                  <div className="desk-panel-muted p-3 text-sm">{snapshotNotice}</div>
                )}
                {refreshFailure && (
                  <div className="rounded-md border border-destructive/60 bg-destructive/5 p-3 text-sm">
                    {refreshFailure}
                  </div>
                )}
                <details data-testid="review-details" className="desk-panel-muted p-4">
                  <summary className="cursor-pointer text-sm font-medium">
                    Review details
                  </summary>
                  <div className="mt-3 space-y-4 text-sm">
                    {secondaryAnalysis}
                  </div>
                </details>
              </aside>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function ResourceHeader({
  resource,
  onImportAnother,
}: {
  resource: ResourceSummary;
  onImportAnother?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {onImportAnother ? (
        <button
          type="button"
          onClick={onImportAnother}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-md px-1 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Import another
        </button>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-2">
        {resource.stale && (
          <Badge variant="outline" className="text-xs">
            Stale
          </Badge>
        )}
        <Badge variant="secondary">Imported</Badge>
        {resource.resumed && (
          <Badge
            variant="outline"
            className="border-emerald-200 bg-emerald-100 text-emerald-900"
          >
            Resumed
          </Badge>
        )}
      </div>
    </div>
  );
}

function ResourceTitle({ resource }: { resource: ResourceSummary }) {
  return (
    <div className="grid border-b border-border/70 bg-muted/35 p-5 sm:p-6">
      <div className="space-y-3">
        <div className="desk-kicker flex items-center gap-2">
          <ClipboardList className="size-4" aria-hidden="true" />
          Imported learning resource
        </div>
        <div className="space-y-2">
          <h1 id="resource-title" className="max-w-3xl text-2xl font-semibold leading-tight">
            {resource.title}
          </h1>
          <p className="text-muted-foreground text-sm">
            {resource.channelName} - {resource.durationLabel} - {resource.publishedLabel}
          </p>
        </div>
      </div>
    </div>
  );
}

function ResourceDetails({ resource }: { resource: ResourceSummary }) {
  return (
    <details className="desk-panel-muted p-4">
      <summary className="cursor-pointer text-sm font-medium">Resource details</summary>
      <dl className="mt-3 grid gap-2 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Transcript</dt>
          <dd className={resource.transcriptAvailable ? "text-foreground" : "text-destructive"}>
            {resource.transcriptAvailable ? "Cached as evidence" : "Not available"}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Fetched</dt>
          <dd>{resource.fetchedAtLabel}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Metadata source</dt>
          <dd>{resource.metadataSourceLabel}</dd>
        </div>
      </dl>
    </details>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="desk-panel-muted min-h-28 space-y-2 p-4">
      <div className="text-primary flex items-center gap-2">
        {icon}
        <p className="desk-kicker">{label}</p>
      </div>
      <p className="text-sm font-medium leading-relaxed">{value}</p>
    </div>
  );
}
