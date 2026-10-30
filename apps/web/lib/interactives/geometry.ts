/** Shared by the checks and the figure widget: where a shape's points land at a setting. */
import { evalExpr } from "./expr";
import type { Shape } from "./schema";

export type Vars = Readonly<Record<string, number>>;

/** A point on a circle, `deg` anticlockwise from pointing right, on a y-down canvas. */
export function arcPoint(cx: number, cy: number, r: number, deg: number): [number, number] {
  const t = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(t), cy - r * Math.sin(t)];
}

/** Every number a shape draws from, evaluated: coordinates, sizes, angles and a text's value. */
export function shapeNumbers(s: Shape, vars: Vars): number[] {
  const e = (v: string | number) => evalExpr(v, vars);
  switch (s.type) {
    case "line": return [s.x1, s.y1, s.x2, s.y2].map(e);
    case "polygon": return s.points.flat().map(e);
    case "circle": return [s.cx, s.cy, s.r].map(e);
    case "rect": return [s.x, s.y, s.width, s.height].map(e);
    case "arc": return [s.cx, s.cy, s.r, s.from, s.to].map(e);
    case "text": return [s.x, s.y, ...(s.value == null ? [] : [s.value])].map(e);
  }
}

/** The points that bound a shape (an arc is sampled along its sweep; text is its anchor). */
export function shapePoints(s: Shape, vars: Vars): [number, number][] {
  const n = shapeNumbers(s, vars);
  switch (s.type) {
    case "line":
    case "polygon": {
      const pts: [number, number][] = [];
      for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i]!, n[i + 1]!]);
      return pts;
    }
    case "circle": {
      const [cx, cy, r] = n as [number, number, number];
      return [[cx - r, cy - r], [cx + r, cy + r]];
    }
    case "rect": {
      const [x, y, w, h] = n as [number, number, number, number];
      return [[x, y], [x + w, y + h]];
    }
    case "arc": {
      const [cx, cy, r, from, to] = n as [number, number, number, number, number];
      return Array.from({ length: 17 }, (_, i) => arcPoint(cx, cy, r, from + ((to - from) * i) / 16));
    }
    case "text":
      return [[n[0]!, n[1]!]];
  }
}

/** Whether a shape has any size to see: a radius, a width and height, a line with length. */
export function shapeHasSize(s: Shape, vars: Vars): boolean {
  const n = shapeNumbers(s, vars);
  switch (s.type) {
    case "circle": return n[2]! > 0;
    case "arc": return n[2]! > 0 && n[3] !== n[4];
    case "rect": return n[2]! > 0 && n[3]! > 0;
    case "line": return n[0] !== n[2] || n[1] !== n[3];
    default: return true;
  }
}
