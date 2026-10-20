"use client";
import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import type { RelationshipType } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";
import { StateGlyph } from "./state-glyph";
import { EDGE_ORDER, EDGE_STYLE, STATE_COPY, STATE_ORDER } from "./visual-language";

function EdgeSample({ type }: { type: RelationshipType }) {
  const s = EDGE_STYLE[type];
  return (
    <svg viewBox="0 0 40 12" width="40" height="12" aria-hidden className="shrink-0">
      <line
        x1="2"
        y1="6"
        x2={s.arrow ? 33 : 38}
        y2="6"
        className={s.stroke}
        strokeWidth={s.width}
        strokeDasharray={s.dash}
        strokeLinecap={s.cap}
      />
      {s.arrow && <path d="M30 2.5L36 6L30 9.5" fill="none" className={s.stroke} strokeWidth={Math.max(1.2, s.width)} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

/**
 * The key. Progress and coverage are always visible (they carry the map's main
 * message); the typed lines tuck away behind a quiet toggle.
 */
export function MapLegend({
  showGap,
  showPartial,
  showHeldUp = false,
  edgeTypes,
}: {
  showGap: boolean;
  showPartial: boolean;
  showHeldUp?: boolean;
  edgeTypes: RelationshipType[];
}) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const panelId = useId();
  const types = EDGE_ORDER.filter((t) => edgeTypes.includes(t));

  return (
    <div className="mt-3 text-[0.8125rem] text-ink-soft">
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="How to read the map">
        {STATE_ORDER.map((s) => (
          <li key={s} className="flex items-center gap-1.5">
            <StateGlyph state={s} size={17} />
            <span>{STATE_COPY[s].label}</span>
          </li>
        ))}
        {showHeldUp && (
          <li className="flex items-center gap-1.5">
            <StateGlyph state="demonstrated" heldUp size={17} />
            <span>Held up</span>
          </li>
        )}
        {showPartial && (
          <li className="flex items-center gap-1.5">
            <StateGlyph state="not-yet" partial size={17} />
            <span>Partly covered</span>
          </li>
        )}
        {showGap && (
          <li className="flex items-center gap-1.5">
            <StateGlyph state="not-yet" gap size={17} />
            <span>A gap</span>
          </li>
        )}
        {types.length > 0 && (
          <li className="ml-auto">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((o) => !o)}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-ink-faint transition-colors hover:text-ink"
            >
              What the lines mean
              <ChevronDown className={cn("size-3.5 transition-transform duration-300", open && "rotate-180")} />
            </button>
          </li>
        )}
      </ul>

      <AnimatePresence initial={false}>
        {open && types.length > 0 && (
          <motion.div
            id={panelId}
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-3">
              {types.map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <EdgeSample type={t} />
                  <span>{EDGE_STYLE[t].legend}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
