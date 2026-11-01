import { describe, expect, it } from "vitest";
import { compileExpr, evalExpr, ExprError, EXPR_FUNCTIONS } from "./expr";

const run = (src: string, vars: Record<string, number> = {}) => compileExpr(src, Object.keys(vars))(vars);

describe("the expression language", () => {
  it("does arithmetic with the usual precedence, right-associative powers and unary minus", () => {
    expect(run("1 + 2 * 3")).toBe(7);
    expect(run("(1 + 2) * 3")).toBe(9);
    expect(run("2 ^ 3 ^ 2")).toBe(512);
    expect(run("-x^2", { x: 3 })).toBe(-9);
    expect(run("10 / 4 - 1")).toBe(1.5);
    expect(run(".5 + 1.5e2")).toBe(150.5);
  });

  it("knows pi and e, and the named variables it is given", () => {
    expect(run("pi")).toBeCloseTo(Math.PI);
    expect(run("e")).toBeCloseTo(Math.E);
    expect(run("2 * h + x", { h: 1.5, x: 4 })).toBe(7);
  });

  it("compares to 1 or 0, and if picks a branch on a non-zero condition", () => {
    expect(run("3 > 2")).toBe(1);
    expect(run("3 <= 2")).toBe(0);
    expect(run("if(x >= 0, 1, -1)", { x: -2 })).toBe(-1);
    expect(run("clamp(x, 0, 10)", { x: 14 })).toBe(10);
  });

  it("has the frozen maths table", () => {
    expect(run("sqrt(16) + abs(-2) + ln(e) + log10(100) + log2(8)")).toBe(4 + 2 + 1 + 2 + 3);
    expect(run("max(1, 7, 3) - min(4, 2)")).toBe(5);
    expect(run("round(2.6) + floor(2.6) + ceil(2.1) + sign(-3)")).toBe(3 + 2 + 3 - 1);
    expect(run("atan2(1, 1)")).toBeCloseTo(Math.PI / 4);
    expect(EXPR_FUNCTIONS).toContain("sin");
    expect(EXPR_FUNCTIONS).not.toContain("log");
  });

  it("returns NaN or Infinity rather than throwing for maths that goes undefined", () => {
    expect(run("sqrt(-1)")).toBeNaN();
    expect(run("1 / x", { x: 0 })).toBe(Infinity);
  });
});

describe("the whitelist", () => {
  const rejects = (src: string, allowed: string[] = []) => expect(() => compileExpr(src, allowed)).toThrow(ExprError);

  it("drops the unlisted log alias", () => rejects("log(10)"));

  it("rejects names it was not given, and unknown functions", () => {
    rejects("y + 1", ["x"]);
    rejects("random()");
    rejects("foo(1)");
  });

  it("rejects strings, property access, assignment, and anything that isn't maths", () => {
    rejects('"a"');
    rejects("'a'");
    rejects("x.constructor", ["x"]);
    rejects("x = 1", ["x"]);
    rejects("[1]");
    rejects("x; 1", ["x"]);
    rejects("`1`");
    rejects("a => a");
    rejects("2 == 2");
  });

  it("will not reach the object prototype through a name or a function", () => {
    rejects("constructor");
    rejects("__proto__");
    rejects("toString(1)");
    rejects("hasOwnProperty(1)");
  });

  it("checks arity and syntax", () => {
    rejects("sin()");
    rejects("sin(1, 2)");
    rejects("if(1, 2)");
    rejects("1 +");
    rejects("(1 + 2");
    rejects("1 2");
    rejects("");
  });

  it("rejects very long expressions", () => rejects("1+".repeat(300) + "1"));
});

describe("evaluating a spec value", () => {
  it("passes numbers through and evaluates strings against the variables", () => {
    expect(evalExpr(3, { a: 1 })).toBe(3);
    expect(evalExpr("a * 2", { a: 4 })).toBe(8);
  });

  it("gives NaN for anything that does not parse", () => {
    expect(evalExpr("b * 2", { a: 4 })).toBeNaN();
    expect(evalExpr("eval(1)", {})).toBeNaN();
  });
});
