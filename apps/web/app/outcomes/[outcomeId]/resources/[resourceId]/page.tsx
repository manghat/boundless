"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ResourceWorkbench } from "@/components/resource-workbench";
import type { IngestedResource } from "@/lib/ingest";
import type { OpenedLearningOutcome, ResourceAttachment } from "@broadly/domain";

type LoadState =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "unauthenticated" }
  | { kind: "error"; message: string }
  | {
      kind: "ready";
      opened: OpenedLearningOutcome;
      attachment: ResourceAttachment;
      resource: IngestedResource;
    };

export default function OutcomeResourcePage({
  params,
}: {
  params: Promise<{ outcomeId: string; resourceId: string }>;
}) {
  const { outcomeId, resourceId } = use(params);
  const [state, setState] = useState<LoadState>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [openedRes, resourceRes] = await Promise.all([
          fetch(`/api/opened-outcomes/${encodeURIComponent(outcomeId)}`),
          fetch(`/api/imports/${encodeURIComponent(resourceId)}`),
        ]);
        if (cancelled) return;
        if (openedRes.status === 401 || resourceRes.status === 401) {
          setState({ kind: "unauthenticated" });
          return;
        }
        const openedData = await openedRes.json().catch(() => ({}));
        const resourceData = await resourceRes.json().catch(() => ({}));
        if (cancelled) return;

        if (openedRes.status === 404 || openedData?.kind === "not-found") {
          setState({ kind: "missing" });
          return;
        }
        if (resourceRes.status === 404 || resourceData?.kind === "not-found") {
          setState({ kind: "missing" });
          return;
        }
        if (!openedRes.ok || !openedData?.ok) {
          setState({ kind: "error", message: openedData?.message ?? "Unable to load this outcome." });
          return;
        }
        if (!resourceRes.ok || !resourceData?.ok) {
          setState({ kind: "error", message: resourceData?.message ?? "Unable to load this resource." });
          return;
        }
        const attachment = (openedData.attachments as readonly ResourceAttachment[]).find(
          (a) => a.resourceId === resourceId,
        );
        if (!attachment) {
          setState({ kind: "missing" });
          return;
        }
        setState({
          kind: "ready",
          opened: openedData.opened,
          attachment,
          resource: resourceData.resource,
        });
      } catch {
        if (!cancelled) setState({ kind: "error", message: "Network error." });
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [outcomeId, resourceId]);

  if (state.kind === "loading") {
    return (
      <main className="desk-shell flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Loading your outcome workbench…</p>
      </main>
    );
  }

  if (state.kind === "unauthenticated") {
    return <Message title="Sign in to open this resource" body="This workbench is private to a learner workspace." />;
  }

  if (state.kind === "missing") {
    return (
      <Message
        title="Not found"
        body="We couldn't find this resource attached to that outcome in your workspace."
      />
    );
  }

  if (state.kind === "error") {
    return <Message title="Something went wrong" body={state.message} />;
  }

  return (
    <ResourceWorkbench
      resource={state.resource}
      resourceId={resourceId}
      resumed
      suppressOpenedNavigation
    />
  );
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <main className="desk-shell flex items-center justify-center">
      <div className="max-w-md space-y-3 text-center">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="text-muted-foreground text-sm leading-6">{body}</p>
        <Link
          href="/"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Learner Home
        </Link>
      </div>
    </main>
  );
}
