/**
 * PROTOTYPE (#224, throwaway). A tiny whitelisted expression language for the
 * `plot` and `figure` widgets. Hand-written Pratt parser: numbers, named
 * variables the caller allows, + - * / ^, unary minus, comparisons, and a
 * fixed table of maths functions. Never eval, never new Function.
 */

type Node =
  | { t: "num"; v: number }
  | { t: "var"; name: string }
  | { t: "neg"; a: Node }
  | { t: "bin"; op: string; a: Node; b: Node }
  | { t: "call"; fn: string; args: Node[] };

const FUNCS: Record<string, (...a: number[]) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, atan2: Math.atan2,
  sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp, ln: Math.log, log: Math.log10, log10: Math.log10, log2: Math.log2,
  min: Math.min, max: Math.max, floor: Math.floor, ceil: Math.ceil, round: Math.round, pow: Math.pow, sign: Math.sign,
  // if(cond, a, b): cond is non-zero → a. Comparisons return 1 or 0.
  if: (c, a, b) => (c ? a! : b!),
  clamp: (v, lo, hi) => Math.min(hi!, Math.max(lo!, v!)),
};
const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E };

const BIN: Record<string, [number, boolean]> = {
  // op: [binding power, right-assoc]
  "<": [1, false], ">": [1, false], "<=": [1, false], ">=": [1, false],
  "+": [2, false], "-": [2, false],
  "*": [3, false], "/": [3, false],
  "^": [5, true],
};

function tokenize(src: string): string[] {
  const out: string[] = [];
  const re = /\s*(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[A-Za-z_][A-Za-z0-9_]*|<=|>=|[-+*/^(),<>])/gy;
  let m: RegExpExecArray | null;
  let i = 0;
  while (i < src.length) {
    re.lastIndex = i;
    m = re.exec(src);
    if (!m) {
      if (/^\s*$/.test(src.slice(i))) break;
      throw new Error(`unexpected "${src.slice(i, i + 8)}"`);
    }
    out.push(m[1]!);
    i = re.lastIndex;
  }
  return out;
}

export function parse(src: string, allowed: readonly string[]): Node {
  if (src.length > 400) throw new Error("expression too long");
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const next = () => toks[p++];
  const expect = (s: string) => {
    if (next() !== s) throw new Error(`expected "${s}"`);
  };

  function prefix(): Node {
    const tok = next();
    if (tok === undefined) throw new Error("unexpected end");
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
        const fn = Object.hasOwn(FUNCS, tok) ? FUNCS[tok] : undefined;
        if (!fn) throw new Error(`unknown function "${tok}"`);
        const args: Node[] = [];
        if (peek() !== ")") {
          do args.push(expr(0));
          while (peek() === "," && next());
        }
        expect(")");
        return { t: "call", fn: tok, args };
      }
      if (Object.hasOwn(CONSTS, tok)) return { t: "num", v: CONSTS[tok]! };
      if (!allowed.includes(tok)) throw new Error(`unknown name "${tok}"`);
      return { t: "var", name: tok };
    }
    throw new Error(`unexpected "${tok}"`);
  }

  function expr(minBp: number): Node {
    let left = prefix();
    for (;;) {
      const op = peek();
      if (op === undefined || !Object.hasOwn(BIN, op)) break;
      const [bp, right] = BIN[op]!;
      if (bp < minBp) break;
      next();
      left = { t: "bin", op, a: left, b: expr(right ? bp : bp + 1) };
    }
    return left;
  }

  const n = expr(0);
  if (p !== toks.length) throw new Error(`unexpected "${toks[p]}"`);
  return n;
}

export function evaluate(n: Node, vars: Record<string, number>): number {
  switch (n.t) {
    case "num": return n.v;
    case "var": return vars[n.name] ?? NaN;
    case "neg": return -evaluate(n.a, vars);
    case "call": return FUNCS[n.fn]!(...n.args.map((a) => evaluate(a, vars)));
    case "bin": {
      const a = evaluate(n.a, vars), b = evaluate(n.b, vars);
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
  return NaN;
}

const cache = new Map<string, Node | Error>();
/** Parse once, evaluate many. Returns NaN for anything that fails to parse. */
export function ev(src: string | number, vars: Record<string, number>): number {
  if (typeof src === "number") return src;
  const key = `${src}|${Object.keys(vars).sort().join(",")}`;
  let n = cache.get(key);
  if (!n) {
    try {
      n = parse(src, Object.keys(vars));
    } catch (e) {
      n = e as Error;
    }
    cache.set(key, n);
  }
  return n instanceof Error ? NaN : evaluate(n, vars);
}
