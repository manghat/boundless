/**
 * The interactive: a zod-typed spec for one of four widgets that Broadly
 * renders with its own components (#241). The model never ships code.
 *
 * - `plot`: curves in x and up to 3 params, with sliders, readouts and markers.
 * - `stepper`: a walk through at least 3 states, with highlights.
 * - `sortOrMatch`: order items, or match pairs.
 * - `figure`: SVG primitives, static (a precise visual) or with params (a small scene).
 *
 * Numbers that may move are a number or an expression in the params, in the
 * frozen language of `expr.ts`. `.describe()` strings are read by the model,
 * so they are written as instructions.
 */
import { z } from "zod";

export const MAX_PARAMS = 3;
export const MAX_SHAPES = 40;
export const MIN_STEPPER_STATES = 3;

export const tone = z.enum(["living", "ember", "dusk", "clay", "ink"]).describe("A Broadly colour: living (green), ember (orange), dusk (violet), clay (grey), ink (text)");
export type Tone = z.infer<typeof tone>;

export const value = z
  .union([z.number(), z.string()])
  .describe("A number, or an expression in the params: + - * / ^, comparisons, pi, e, and sin cos tan asin acos atan atan2 sqrt abs exp ln log10 log2 min max floor ceil round pow sign if clamp");
export type Value = z.infer<typeof value>;

const description = z
  .string()
  .min(1)
  .max(400)
  .describe("One or two plain sentences for a screen reader: what is shown and what the controls do. Never the answer.");

export const param = z.object({
  name: z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/).describe("A short identifier used in expressions, e.g. h or L. Not x, pi, e or a function name."),
  label: z.string().min(1).describe("The slider's label. Never names the property being taught."),
  min: z.number(),
  max: z.number(),
  step: z.number().positive(),
  value: z.number().describe("The starting value, between min and max"),
  unit: z.string().nullish(),
  contrast: z
    .boolean()
    .nullish()
    .describe("true only when moving this slider is meant to change nothing and the teaching names it as the contrast"),
});
export type Param = z.infer<typeof param>;

export const readout = z.object({
  label: z.string().min(1),
  expr: z.string().describe("An expression in the params"),
  unit: z.string().nullish(),
  digits: z.number().int().min(0).max(6).nullish(),
});
export type Readout = z.infer<typeof readout>;

const axis = z.object({ label: z.string(), min: z.number(), max: z.number() });

export const plotWidget = z.object({
  kind: z.literal("plot"),
  title: z.string().min(1),
  caption: z.string(),
  description,
  x: axis,
  y: axis,
  params: z.array(param).max(MAX_PARAMS),
  curves: z
    .array(z.object({ expr: z.string().describe("y as an expression in x and the params"), label: z.string(), tone, dashed: z.boolean().nullish() }))
    .min(1)
    .max(4),
  markers: z.array(z.object({ x: value, y: value, label: z.string(), tone })).max(4).nullish(),
  readouts: z.array(readout).max(4).nullish(),
});
export type Plot = z.infer<typeof plotWidget>;

export const stepMark = z.enum(["focus", "done", "out", "plain"]);
export type StepMark = z.infer<typeof stepMark>;

export const stepperWidget = z.object({
  kind: z.literal("stepper"),
  title: z.string().min(1),
  caption: z.string(),
  description,
  layout: z.enum(["row", "grid"]),
  columns: z.number().int().min(1).max(8).nullish().describe("grid layout: how many columns"),
  states: z
    .array(
      z.object({
        note: z.string().describe("What happens in this state, in a sentence"),
        items: z.array(z.object({ label: z.string(), sub: z.string().nullish(), mark: stepMark })).min(1).max(24),
      }),
    )
    .min(MIN_STEPPER_STATES)
    .max(10)
    .describe("The same items in every state, with marks that move: at least 3 states"),
});
export type Stepper = z.infer<typeof stepperWidget>;

export const sortOrMatchWidget = z.object({
  kind: z.literal("sortOrMatch"),
  title: z.string().min(1),
  prompt: z.string(),
  description,
  mode: z.enum(["order", "match"]),
  order: z.array(z.string()).nullish().describe("mode order: the items in their correct order"),
  pairs: z.array(z.object({ left: z.string(), right: z.string() })).nullish().describe("mode match: each left with its right"),
  explain: z.string().describe("Shown once everything is in place"),
});
export type SortOrMatch = z.infer<typeof sortOrMatchWidget>;

const stroke = { tone, dashed: z.boolean().nullish() };
const arrow = z.boolean().nullish().describe("true draws an arrowhead at the end");

export const shape = z.discriminatedUnion("type", [
  z.object({ type: z.literal("line"), x1: value, y1: value, x2: value, y2: value, ...stroke, arrow }),
  z.object({ type: z.literal("polygon"), points: z.array(z.tuple([value, value])).min(3).max(12), tone, fill: z.boolean().nullish() }),
  z.object({ type: z.literal("circle"), cx: value, cy: value, r: value, tone, fill: z.boolean().nullish() }),
  z.object({ type: z.literal("rect"), x: value, y: value, width: value, height: value, tone, fill: z.boolean().nullish() }),
  z.object({
    type: z.literal("arc"),
    cx: value,
    cy: value,
    r: value,
    from: value.describe("Start angle in degrees, anticlockwise from pointing right"),
    to: value.describe("End angle in degrees, anticlockwise from pointing right"),
    ...stroke,
    arrow,
  }),
  z.object({
    type: z.literal("text"),
    x: value,
    y: value,
    text: z.string(),
    value: value.nullish().describe("A number shown after the text, e.g. an expression in the params"),
    digits: z.number().int().min(0).max(6).nullish(),
    unit: z.string().nullish(),
    tone,
  }),
]);
export type Shape = z.infer<typeof shape>;

export const figureWidget = z.object({
  kind: z.literal("figure"),
  title: z.string().min(1),
  caption: z.string(),
  description,
  width: z.number().positive(),
  height: z.number().positive().describe("Canvas size; y grows downward. Every shape must sit wholly on the canvas at the starting values."),
  params: z.array(param).max(MAX_PARAMS),
  shapes: z.array(shape).min(1).max(MAX_SHAPES),
  readouts: z.array(readout).max(4).nullish(),
});
export type Figure = z.infer<typeof figureWidget>;

export const interactive = z.discriminatedUnion("kind", [plotWidget, stepperWidget, sortOrMatchWidget, figureWidget]);
export type Interactive = z.infer<typeof interactive>;
export type InteractiveKind = Interactive["kind"];
