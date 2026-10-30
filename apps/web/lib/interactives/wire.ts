/**
 * The interactive as the model writes it in a structured call. Gemini's
 * response schema takes no tuples, and rejects item caps that multiply into
 * too many states (a capped array inside a capped array, or a big union capped
 * at 40), so on the wire (all checked live, 2026-10-30):
 *
 * - a polygon's points travel as `{x, y}` objects, uncapped;
 * - a stepper state's items are uncapped;
 * - a figure's shapes are uncapped.
 *
 * Everything else is the kit's own schema. `fromWire` turns a wire spec back
 * into the kit's shape, and `checkInteractive` then holds it to every kit cap.
 */
import { z } from "zod";
import { figureWidget, MAX_SHAPES, MIN_STEPPER_STATES, plotWidget, shape, sortOrMatchWidget, stepperWidget, value, type Interactive, type Value } from "./schema";

const [line, polygon, circle, rect, arc, text] = shape.options;

const wireShape = z.discriminatedUnion("type", [line, polygon.extend({ points: z.array(z.object({ x: value, y: value })).describe("3 to 12 corners") }), circle, rect, arc, text]);

const wireState = stepperWidget.shape.states.element;

export const wireInteractive = z.discriminatedUnion("kind", [
  plotWidget,
  stepperWidget.extend({
    states: z
      .array(wireState.extend({ items: z.array(wireState.shape.items.element).describe("1 to 24 items") }))
      .min(MIN_STEPPER_STATES)
      .max(10)
      .describe(stepperWidget.shape.states.description ?? ""),
  }),
  sortOrMatchWidget,
  figureWidget.extend({ shapes: z.array(wireShape).min(1).describe(`1 to ${MAX_SHAPES} shapes`) }),
]);
export type WireInteractive = z.infer<typeof wireInteractive>;

/** A wire spec in the kit's shape: polygon points back to pairs. Not checked: run `checkInteractive` on it. */
export function fromWire(w: WireInteractive): Interactive {
  if (w.kind !== "figure") return w;
  return { ...w, shapes: w.shapes.map((s) => (s.type === "polygon" ? { ...s, points: s.points.map((p): [Value, Value] => [p.x, p.y]) } : s)) };
}
