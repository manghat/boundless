/**
 * The interactives' expression language (#241, frozen).
 *
 * A hand-written Pratt parser over a whitelist: numbers, the names the caller
 * allows, `pi` and `e`, `+ - * / ^`, unary minus, comparisons (1 or 0), and a
 * fixed table of maths functions. No eval, no `new Function`, no random, no
 * user functions, no strings. Anything outside the whitelist is an ExprError.
 */

type Node =
  | { t: "num"; v: number }
  | { t: "var"; name: string }
  | { t: "neg"; a: Node }
  | { t: "bin"; op: BinOp; a: Node; b: Node }
  | { t: "call"; fn: string; args: Node[] };

type BinOp = "<" | ">" | "<=" | ">=" | "+" | "-" | "*" | "/" | "^";

export class ExprError extends Error {
  override name = "ExprError";
}

type Fn = { arity: number | [number, number]; f: (...a: number[]) => number };
const FUNCS: Record<string, Fn> = {
  sin: { arity: 1, f: Math.sin },
  cos: { arity: 1, f: Math.cos },
  tan: { arity: 1, f: Math.tan },
  asin: { arity: 1, f: Math.asin },
  acos: { arity: 1, f: Math.acos },
  atan: { arity: 1, f: Math.atan },
  atan2: { arity: 2, f: Math.atan2 },
  sqrt: { arity: 1, f: Math.sqrt },
  abs: { arity: 1, f: Math.abs },
  exp: { arity: 1, f: Math.exp },
  ln: { arity: 1, f: Math.log },
  log10: { arity: 1, f: Math.log10 },
  log2: { arity: 1, f: Math.log2 },
  min: { arity: [1, 8], f: Math.min },
  max: { arity: [1, 8], f: Math.max },
  floor: { arity: 1, f: Math.floor },
  ceil: { arity: 1, f: Math.ceil },
  round: { arity: 1, f: Math.round },
  pow: { arity: 2, f: Math.pow },
  sign: { arity: 1, f: Math.sign },
  // if(cond, a, b): a when cond is non-zero. Comparisons give 1 or 0.
  if: { arity: 3, f: (c, a, b) => (c ? a! : b!) },
  clamp: { arity: 3, f: (v, lo, hi) => Math.min(hi!, Math.max(lo!, v!)) },
};
const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E };

/** The function names the language knows, for prompts and docs. */
export const EXPR_FUNCTIONS: readonly string[] = Object.keys(FUNCS);
/** Names a param may not take: the plot's `x`, the constants and the functions. */
export const RESERVED_NAMES: readonly string[] = ["x", ...Object.keys(CONSTS), ...Object.keys(FUNCS)];

const MAX_LENGTH = 400;

// op: [binding power, right-associative]
const BIN: Record<BinOp, [number, boolean]> = {
  "<": [1, false], ">": [1, false], "<=": [1, false], ">=": [1, false],
  "+": [2, false], "-": [2, false],
  "*": [3, false], "/": [3, false],
  "^": [5, true],
};
const isBinOp = (s: string | undefined): s is BinOp => s !== undefined && Object.hasOwn(BIN, s);

function tokenize(src: string): string[] {
  const out: string[] = [];
  const re = /\s*(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[A-Za-z_][A-Za-z0-9_]*|<=|>=|[-+*/^(),<>])/y;
  let i = 0;
  while (i < src.length) {
    re.lastIndex = i;
    const m = re.exec(src);
    if (!m) {
      if (/^\s*$/.test(src.slice(i))) break;
      throw new ExprError(`unexpected "${src.slice(i, i + 8).trim()}"`);
    }
    out.push(m[1]!);
    i = re.lastIndex;
  }
  return out;
}

function parse(src: string, allowed: readonly string[]): Node {
  if (src.length > MAX_LENGTH) throw new ExprError("expression too long");
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const next = () => toks[p++];
  const expect = (s: string) => {
    if (next() !== s) throw new ExprError(`expected "${s}"`);
  };

  function prefix(): Node {
    const tok = next();
    if (tok === undefined) throw new ExprError("unexpected end");
    if (/^[\d.]/.test(tok)) return { t: "num", v: Number(tok) };
    if (tok === "-") return { t: "neg", a: expr(4) };
    if (tok === "+") return expr(4);
    if (tok === "(") {
      const a = expr(0);
      expect(")");
      return a;
    }
    if (/^[A-Za-z_]/.test(tok)) {
      if (peek() === "(") {
        next();
        const fn = Object.hasOwn(FUNCS, tok) ? FUNCS[tok]! : undefined;
        if (!fn) throw new ExprError(`unknown function "${tok}"`);
        const args: Node[] = [];
        if (peek() !== ")") {
          args.push(expr(0));
          while (peek() === ",") {
            next();
            args.push(expr(0));
          }
        }
        expect(")");
        const [lo, hi] = typeof fn.arity === "number" ? [fn.arity, fn.arity] : fn.arity;
        if (args.length < lo || args.length > hi) throw new ExprError(`${tok} takes ${lo === hi ? lo : `${lo} to ${hi}`} argument${hi === 1 ? "" : "s"}`);
        return { t: "call", fn: tok, args };
      }
      if (Object.hasOwn(CONSTS, tok)) return { t: "num", v: CONSTS[tok]! };
      if (!allowed.includes(tok)) throw new ExprError(`unknown name "${tok}"`);
      return { t: "var", name: tok };
    }
    throw new ExprError(`unexpected "${tok}"`);
  }

  function expr(minBp: number): Node {
    let left = prefix();
    for (;;) {
      const op = peek();
      if (!isBinOp(op)) break;
      const [bp, right] = BIN[op];
      if (bp < minBp) break;
      next();
      left = { t: "bin", op, a: left, b: expr(right ? bp : bp + 1) };
    }
    return left;
  }

  const n = expr(0);
  if (p !== toks.length) throw new ExprError(`unexpected "${toks[p]}"`);
  return n;
}

function evaluate(n: Node, vars: Readonly<Record<string, number>>): number {
  switch (n.t) {
    case "num":
      return n.v;
    case "var":
      return Object.hasOwn(vars, n.name) ? vars[n.name]! : NaN;
    case "neg":
      return -evaluate(n.a, vars);
    case "call":
      return FUNCS[n.fn]!.f(...n.args.map((a) => evaluate(a, vars)));
    case "bin": {
      const a = evaluate(n.a, vars);
      const b = evaluate(n.b, vars);
      switch (n.op) {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/": return a / b;
        case "^": return Math.pow(a, b);
        case "<": return a < b ? 1 : 0;
        case ">": return a > b ? 1 : 0;
        case "<=": return a <= b ? 1 : 0;
        case ">=": return a >= b ? 1 : 0;
      }
    }
  }
}

export type CompiledExpr = (vars: Readonly<Record<string, number>>) => number;

/** Parse once against the allowed names; throws ExprError on anything outside the whitelist. */
export function compileExpr(src: string, allowed: readonly string[]): CompiledExpr {
  const n = parse(src, allowed);
  return (vars) => evaluate(n, vars);
}

const CACHE_LIMIT = 1000;
const cache = new Map<string, CompiledExpr | ExprError>();

/**
 * A spec value: a number as is, or an expression over `vars`. NaN for anything
 * that does not parse, so a renderer never throws on a bad spec.
 */
export function evalExpr(src: string | number, vars: Readonly<Record<string, number>>): number {
  if (typeof src === "number") return src;
  const key = `${src}|${Object.keys(vars).sort().join(",")}`;
  let c = cache.get(key);
  if (!c) {
    try {
      c = compileExpr(src, Object.keys(vars));
    } catch (e) {
      if (!(e instanceof ExprError)) throw e;
      c = e;
    }
    if (cache.size >= CACHE_LIMIT) cache.clear();
    cache.set(key, c);
  }
  return c instanceof ExprError ? NaN : c(vars);
}
