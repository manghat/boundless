/**
 * Interactives: a typed widget kit the tutor can attach to a teaching (#244).
 *
 * - `interactive` (zod) and its types: the spec the model writes.
 * - `checkInteractive`: zod plus the deterministic checks; drop on `ok: false`.
 * - `sampleValues`: worked-out numbers for the teaching check.
 * - `InteractiveView`: renders a checked spec.
 */
export {
  interactive,
  plotWidget,
  stepperWidget,
  sortOrMatchWidget,
  figureWidget,
  shape,
  param,
  readout,
  tone,
  MAX_PARAMS,
  MAX_SHAPES,
  MIN_STEPPER_STATES,
  type Interactive,
  type InteractiveKind,
  type Plot,
  type Stepper,
  type SortOrMatch,
  type Figure,
  type Shape,
  type Param,
  type Readout,
  type Tone,
  type StepMark,
  type Value,
} from "./schema";
export { checkInteractive, sampleValues, paramDefaults, type CheckResult, type SampleSetting, type SampleValue } from "./checks";
export { compileExpr, evalExpr, ExprError, EXPR_FUNCTIONS, RESERVED_NAMES, type CompiledExpr } from "./expr";
export { InteractiveView } from "./components/interactive-view";
export { PlotView } from "./components/plot";
export { StepperView } from "./components/stepper";
export { SortOrMatchView } from "./components/sort-or-match";
export { FigureView } from "./components/figure";
