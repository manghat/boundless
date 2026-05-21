"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { isValidYouTubeUrl } from "@/lib/youtube";
import { buildMockLearningResource, formatDuration, type MockLearningResource } from "@/lib/mock-resource";

const BLOOM_LABEL: Record<string, string> = {
  remember: "Remember",
  understand: "Understand",
  apply: "Apply",
  analyze: "Analyze",
  evaluate: "Evaluate",
  create: "Create",
};

export default function Home() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [resource, setResource] = useState<MockLearningResource | null>(null);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!isValidYouTubeUrl(url)) {
      setError("Please paste a valid YouTube URL to import this Learning Resource.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setResource(buildMockLearningResource(url));
      setLoading(false);
    }, 800);
  }

  function handleReset() {
    setResource(null);
    setUrl("");
    setError("");
  }

  if (resource) {
    return <ResourceSummary resource={resource} onReset={handleReset} />;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-24">
      <div className="w-full max-w-lg space-y-8">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">Broadly Learning</h1>
          <p className="text-muted-foreground text-sm">
            Paste a YouTube URL to build your outcome-centered Learning Map.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex gap-2">
            <Input
              type="url"
              placeholder="https://youtube.com/watch?v=..."
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setError("");
              }}
              aria-label="YouTube URL"
              aria-invalid={!!error}
              className="flex-1"
            />
            <Button type="submit" disabled={loading || !url.trim()}>
              {loading ? "Analyzing…" : "Import"}
            </Button>
          </div>
          {error && <p className="text-destructive text-sm">{error}</p>}
        </form>

        <p className="text-muted-foreground text-center text-xs">
          Supports youtube.com and youtu.be links
        </p>
      </div>
    </main>
  );
}

function ResourceSummary({
  resource,
  onReset,
}: {
  resource: MockLearningResource;
  onReset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center px-4 py-16">
      <div className="w-full max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={onReset}
            className="text-muted-foreground hover:text-foreground text-sm transition-colors"
          >
            ← Import another
          </button>
          <Badge variant="secondary">Analyzed</Badge>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <CardTitle className="text-xl">{resource.title}</CardTitle>
                <CardDescription>
                  {resource.channelName} · {formatDuration(resource.durationSeconds)}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground text-sm leading-relaxed">{resource.summary}</p>

            <Separator />

            <div className="space-y-3">
              <h2 className="text-sm font-medium">Outcome Candidates</h2>
              <p className="text-muted-foreground text-xs">
                Select or refine these into your Learning Outcomes to drive the Learning Map.
              </p>
              <ul className="space-y-2">
                {resource.outcomeCandidates.map((candidate) => (
                  <li
                    key={candidate.id}
                    className="bg-muted/50 flex items-start gap-3 rounded-lg px-4 py-3"
                  >
                    <Badge variant="outline" className="mt-0.5 shrink-0 text-xs">
                      {BLOOM_LABEL[candidate.bloomLevel]}
                    </Badge>
                    <span className="text-sm">{candidate.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Separator />

            <div className="space-y-3">
              <h2 className="text-sm font-medium">Resource Segments</h2>
              <p className="text-muted-foreground text-xs">
                High-fit segments identified for your Learning Queue.
              </p>
              <ul className="space-y-2">
                {resource.segments.map((segment) => (
                  <li key={segment.id} className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground font-mono text-xs">
                        {formatDuration(segment.startSeconds)}–{formatDuration(segment.endSeconds)}
                      </span>
                      <span className="text-sm font-medium">{segment.label}</span>
                    </div>
                    <p className="text-muted-foreground text-xs">{segment.fitReason}</p>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <p className="text-muted-foreground text-center text-xs">
          This is a mocked analysis. Live analysis runs in the Learning Queue.
        </p>
      </div>
    </main>
  );
}
