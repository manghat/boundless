"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ProgressState } from "@/lib/learning/schemas";
import { LivingMap } from "@/components/map/living-map";
import { STATE_COPY, STATE_ORDER } from "@/components/map/visual-language";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { fixtures, type MapFixture } from "./fixtures";

type Preset = "fresh" | "moving" | "far";
type Frame = "phone" | "tablet" | "fluid";

const FRAME_WIDTH: Record<Frame, string> = { phone: "22.5rem", tablet: "40rem", fluid: "100%" };

function presetStates(fx: MapFixture, preset: Preset): Record<string, ProgressState> {
  const out: Record<string, ProgressState> = {};
  const rest = fx.nodes.filter((n) => n.role !== "goal");
  fx.nodes.forEach((n) => {
    out[n.id] = n.coverage === "not-covered" ? "not-yet" : "in-view";
  });
  if (preset === "moving") {
    rest.slice(0, Math.ceil(rest.length * 0.45)).forEach((n, i) => {
      if (n.coverage !== "not-covered") out[n.id] = i < 2 ? "demonstrated" : "engaged";
    });
  }
  if (preset === "far") {
    rest.forEach((n, i) => {
      if (n.role === "next-level") return;
      if (n.coverage !== "not-covered") out[n.id] = i % 3 === 2 ? "engaged" : "demonstrated";
    });
    const goal = fx.nodes.find((n) => n.role === "goal");
    if (goal) out[goal.id] = "engaged";
  }
  return out;
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="eyebrow mb-1.5">{label}</p>
      <div role="group" aria-label={label} className="inline-flex rounded-[var(--radius-control)] border border-rule bg-paper-raised p-0.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "h-8 whitespace-nowrap rounded-[calc(var(--radius-control)-2px)] px-3 text-[0.8125rem] transition-colors",
              value === o.value ? "bg-ink text-paper" : "text-ink-soft hover:text-ink",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <div>
      <p className="eyebrow mb-1.5">{label}</p>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={onClick}
        className={cn(
          "relative h-8 w-14 rounded-full border transition-colors",
          on ? "border-living bg-living-wash" : "border-rule bg-paper-raised",
        )}
      >
        <span
          className={cn(
            "absolute top-1/2 size-5 -translate-y-1/2 rounded-full transition-all duration-300 ease-[var(--ease-spring)]",
            on ? "left-[calc(100%-1.5rem)] bg-living" : "left-1 bg-ink-faint",
          )}
        />
      </button>
    </div>
  );
}

export function MapPlayground() {
  const [fixtureId, setFixtureId] = useState(fixtures[0]!.id);
  const fixture = fixtures.find((f) => f.id === fixtureId) ?? fixtures[0]!;
  const [preset, setPreset] = useState<Preset>("moving");
  const [states, setStates] = useState(() => presetStates(fixtures[0]!, "moving"));
  const [selected, setSelected] = useState<string | null>(null);
  const [frame, setFrame] = useState<Frame>("fluid");
  const [highlightOn, setHighlightOn] = useState(false);
  const [gapsOn, setGapsOn] = useState(false);
  const [celebrate, setCelebrate] = useState<string[]>([]);
  const [streamN, setStreamN] = useState<number | null>(null);
  const [empty, setEmpty] = useState(false);
  const celebrateTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const pickFixture = (id: string) => {
    const fx = fixtures.find((f) => f.id === id)!;
    setFixtureId(id);
    setSelected(null);
    setStreamN(null);
    setStates(presetStates(fx, preset));
  };
  const pickPreset = (p: Preset) => {
    setPreset(p);
    setStates(presetStates(fixture, p));
  };

  const fire = useCallback((ids: string[]) => {
    clearTimeout(celebrateTimer.current);
    setCelebrate([]);
    // a tick later so the same ids can play again
    celebrateTimer.current = setTimeout(() => {
      setCelebrate(ids);
      celebrateTimer.current = setTimeout(() => setCelebrate([]), 4500);
    }, 30);
  }, []);
  useEffect(() => () => clearTimeout(celebrateTimer.current), []);

  const setNodeState = (id: string, s: ProgressState) => {
    setStates((prev) => ({ ...prev, [id]: s }));
    if (s !== "not-yet") fire([id]);
  };

  const acceptEvidence = () => {
    const pool = fixture.nodes.filter((n) => states[n.id] !== "demonstrated" && n.coverage !== "not-covered");
    const pick = pool.slice(0, 3);
    if (!pick.length) return;
    setStates((prev) => ({ ...prev, ...Object.fromEntries(pick.map((n) => [n.id, "demonstrated" as const])) }));
    fire(pick.map((n) => n.id));
  };

  // pretend to be a plan arriving over the wire
  const stream = () => {
    setSelected(null);
    setStreamN(1);
  };
  useEffect(() => {
    if (streamN === null) return;
    if (streamN >= fixture.nodes.length) {
      const t = setTimeout(() => setStreamN(null), 400);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStreamN((c) => (c === null ? c : c + 1)), 520);
    return () => clearTimeout(t);
  }, [streamN, fixture.nodes.length]);

  const nodes = empty ? [] : streamN === null ? fixture.nodes : fixture.nodes.slice(0, streamN);
  const highlight = useMemo(
    () => (highlightOn ? fixture.nodes.filter((n) => n.role === "core").slice(0, 2).map((n) => n.id) : []),
    [highlightOn, fixture],
  );
  const gapNodeIds = useMemo(() => (gapsOn ? fixture.nodes.filter((n) => n.coverage === "partial").map((n) => n.id) : []), [gapsOn, fixture]);
  const selectedNode = fixture.nodes.find((n) => n.id === selected);

  return (
    <div>
      <div className="pt-6 pb-8">
        <p className="eyebrow">Dev · Component</p>
        <h1 className="display mt-2 text-4xl font-medium sm:text-5xl">The Living Map</h1>
        <p className="mt-3 max-w-2xl text-ink-soft">
          Hover, focus or tap a node. Tab through them, use the arrow keys, Enter to pin, Esc to let go. Try the buttons: each is a moment the
          product will actually have.
        </p>
      </div>

      <section aria-label="Controls" className="grid gap-x-8 gap-y-5 rounded-[var(--radius-card)] bg-paper-sunk px-5 py-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <Segmented
          label="Map"
          value={fixtureId}
          onChange={pickFixture}
          options={fixtures.map((f) => ({ value: f.id, label: f.name.split(" (")[0]! }))}
        />
        <Segmented
          label="Progress"
          value={preset}
          onChange={pickPreset}
          options={[
            { value: "fresh", label: "Fresh" },
            { value: "moving", label: "Moving" },
            { value: "far", label: "Far along" },
          ]}
        />
        <Segmented
          label="Width"
          value={frame}
          onChange={setFrame}
          options={[
            { value: "phone", label: "Phone" },
            { value: "tablet", label: "Tablet" },
            { value: "fluid", label: "Fluid" },
          ]}
        />
        <div className="flex flex-wrap items-end gap-5">
          <Toggle label="Highlight" on={highlightOn} onClick={() => setHighlightOn((v) => !v)} />
          <Toggle label="Mark gaps" on={gapsOn} onClick={() => setGapsOn((v) => !v)} />
          <Toggle label="Empty" on={empty} onClick={() => setEmpty((v) => !v)} />
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-4">
          <Button size="sm" variant="secondary" onClick={stream}>
            Stream it in
          </Button>
          <Button size="sm" variant="secondary" onClick={acceptEvidence}>
            Accept evidence ✦ celebrate
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setStates(presetStates(fixture, preset));
              setCelebrate([]);
            }}
          >
            Reset progress
          </Button>
          <span className="mx-1 hidden h-5 w-px bg-rule sm:block" />
          <span className="text-[0.8125rem] text-ink-faint">
            {selectedNode ? (
              <>
                Set <strong className="font-medium text-ink">{selectedNode.label}</strong> to:
              </>
            ) : (
              "Select a node to set its state:"
            )}
          </span>
          {STATE_ORDER.map((s) => (
            <Button
              key={s}
              size="sm"
              variant={selected && states[selected] === s ? "primary" : "ghost"}
              disabled={!selected}
              onClick={() => selected && setNodeState(selected, s)}
            >
              {STATE_COPY[s].label}
            </Button>
          ))}
        </div>
      </section>

      <section aria-label="Full map" className="mt-8">
        <div className="mx-auto transition-[max-width] duration-500 ease-[var(--ease-out-soft)]" style={{ maxWidth: FRAME_WIDTH[frame] }}>
          <LivingMap
            nodes={nodes}
            edges={fixture.edges}
            growing={streamN !== null}
            states={states}
            highlight={highlight}
            celebrate={celebrate}
            gapNodeIds={gapNodeIds}
            selectedId={selected}
            onSelect={setSelected}
            detailExtra={(node) => (
              <p className="text-[0.8125rem] text-ink-faint">
                <span className="eyebrow mr-2">Slot</span>Segments that teach <em className="not-italic text-ink-soft">{node.label}</em> go here.
              </p>
            )}
          />
        </div>
      </section>

      <section aria-label="Mini maps" className="mt-16">
        <p className="eyebrow">Mini variant</p>
        <h2 className="display mt-2 text-2xl font-medium">Thumbnails, tiles and a glance</h2>
        <div className="mt-6 grid items-end gap-6 sm:grid-cols-[1fr_1.4fr_1fr]">
          {([
            ["w-full max-w-[11rem]", "Tiny"],
            ["w-full max-w-[18rem]", "Desk tile"],
            ["w-full max-w-[15rem]", "With highlight"],
          ] as const).map(([cls, name], i) => (
            <figure key={name} className={cls}>
              <div className="card p-3">
                <LivingMap
                  variant="mini"
                  nodes={fixture.nodes}
                  edges={fixture.edges}
                  states={states}
                  highlight={i === 2 ? fixture.nodes.filter((n) => n.role === "core").slice(0, 2).map((n) => n.id) : undefined}
                />
              </div>
              <figcaption className="eyebrow mt-2">{name}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
