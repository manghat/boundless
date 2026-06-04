"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IngestedResource } from "@/lib/ingest";
import { isValidYouTubeUrl } from "@/lib/youtube";

type FormState =
  | { stage: "idle" }
  | { stage: "submitting" }
  | { stage: "error"; kind: string; message: string };

const ERROR_LABELS: Record<string, string> = {
  "no-transcript": "No transcript",
  private: "Private or restricted",
  unsupported: "Not supported",
  network: "Connection error",
};

/**
 * Client island for importing a Learning Resource from Learner Home. Keeps the
 * surrounding home surface server-rendered; only the import interaction needs
 * the client. Validates YouTube URLs, shows submission state, and navigates to
 * the Resource Workbench on success.
 */
export function ResourceImportForm({ hasLibrary }: { hasLibrary: boolean }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [validationError, setValidationError] = useState("");
  const [state, setState] = useState<FormState>({ stage: "idle" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setValidationError("");

    const trimmed = url.trim();
    if (!isValidYouTubeUrl(trimmed)) {
      setValidationError(
        "Please paste a valid YouTube URL to import this Learning Resource.",
      );
      return;
    }

    setState({ stage: "submitting" });

    try {
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = (await res.json()) as
        | { ok: true; resource: IngestedResource; resourceId: string; resumed?: boolean }
        | { ok: false; kind: string; message: string };

      if (data.ok) {
        const resumedParam = data.resumed === true ? "1" : "0";
        router.push(
          `/resources/${encodeURIComponent(data.resourceId)}?resumed=${resumedParam}`,
        );
      } else {
        setState({ stage: "error", kind: data.kind, message: data.message });
      }
    } catch {
      setState({
        stage: "error",
        kind: "network",
        message:
          "Something went wrong connecting to the import service. Please try again.",
      });
    }
  }

  const isSubmitting = state.stage === "submitting";

  return (
    <form onSubmit={handleSubmit} className="space-y-3" data-testid="resource-import-form">
      {hasLibrary && <p className="desk-kicker">Add another</p>}
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
        <Input
          type="url"
          placeholder="https://youtube.com/watch?v=..."
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setValidationError("");
            if (state.stage === "error") setState({ stage: "idle" });
          }}
          aria-label="YouTube URL"
          aria-invalid={!!validationError}
          className="h-11"
          disabled={isSubmitting}
        />
        <Button type="submit" className="h-11" disabled={isSubmitting || !url.trim()}>
          {isSubmitting ? "Importing…" : "Import"}
        </Button>
      </div>
      {validationError && <p className="text-destructive text-sm">{validationError}</p>}
      {state.stage === "error" && (
        <div
          className="border-destructive/40 bg-destructive/5 space-y-1 rounded-md border p-3"
          data-testid="import-error"
          role="alert"
        >
          <p className="text-destructive text-sm font-medium">
            {ERROR_LABELS[state.kind] ?? "Couldn't import this resource"}
          </p>
          <p className="text-muted-foreground text-sm leading-6">{state.message}</p>
        </div>
      )}
    </form>
  );
}
