"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ResourceImportBridge } from "@/components/resource-import-bridge";
import type { IngestedResource } from "@/lib/ingest";
import type { LearnerOpenedOutcomeSummary } from "@broadly/db";

type LoadState =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "unauthenticated" }
  | { kind: "error"; message: string }
  | {
      kind: "ready";
      resource: IngestedResource;
      activeOutcomes: readonly LearnerOpenedOutcomeSummary[];
    };

export default function ResourcePage({
  params,
}: {
  params: Promise<{ resourceId: string }>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resourceId } = use(params);
  const [state, setState] = useState<LoadState>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [resourceRes, outcomesRes] = await Promise.all([
          fetch(`/api/imports/${encodeURIComponent(resourceId)}`),
          fetch("/api/opened-outcomes"),
        ]);
        if (cancelled) return;

        if (resourceRes.status === 401 || outcomesRes.status === 401) {
          setState({ kind: "unauthenticated" });
          return;
        }

        const resourceData = await resourceRes.json().catch(() => ({}));
        const outcomesData = await outcomesRes.json().catch(() => ({}));
        if (cancelled) return;

        if (resourceRes.status === 404 || resourceData?.kind === "not-found") {
          setState({ kind: "missing" });
          return;
        }
        if (!resourceRes.ok || !resourceData?.ok) {
          setState({
            kind: "error",
            message: resourceData?.message ?? "Unable to load this resource.",
          });
          return;
        }
        setState({
          kind: "ready",
          resource: resourceData.resource,
          activeOutcomes: outcomesRes.ok && outcomesData?.ok ? outcomesData.items : [],
        });
      } catch {
        if (!cancelled) {
          setState({ kind: "error", message: "Network error." });
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [resourceId]);

  if (state.kind === "loading") {
    return (
      <main className="desk-shell flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Opening this resource...</p>
      </main>
    );
  }

  if (state.kind === "unauthenticated") {
    return <Message title="Sign in to open this resource" body="This workbench is private to a learner workspace." />;
  }

  if (state.kind === "missing") {
    return (
      <Message
        title="Resource not found"
        body="We couldn't find this Learning Resource in your workspace. It may have been removed, or you might be signed in to a different workspace."
      />
    );
  }

  if (state.kind === "error") {
    return <Message title="Something went wrong" body={state.message} />;
  }

  return (
    <ResourceImportBridge
      resource={state.resource}
      resourceId={resourceId}
      resumed={searchParams.get("resumed") !== "0"}
      activeOutcomes={state.activeOutcomes}
      onBack={() => router.push("/")}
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
