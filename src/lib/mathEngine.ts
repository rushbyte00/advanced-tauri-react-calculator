import type { MathJsInstance } from "mathjs";
import { CALC_DEPS, createMathInstance } from "./mathjs";

export type AngleMode = "DEG" | "RAD" | "GRAD";

const trigDirect = ["sin", "cos", "tan", "sec", "csc", "cot"] as const;
const trigInverse = ["asin", "acos", "atan", "asec", "acsc", "acot"] as const;

const instanceCache = new Map<string, MathJsInstance>();

/**
 * Builds (and caches) a dedicated mathjs instance configured for a given
 * angle mode. Trig functions are overridden so DEG/GRAD input & output is
 * transparently converted to/from radians internally, while everything
 * else (BigNumber precision, complex numbers, units, matrices...) keeps
 * mathjs' full native power.
 */
export function getMathInstance(angleMode: AngleMode, precision = 64): MathJsInstance {
  const key = `${angleMode}:${precision}`;
  const cached = instanceCache.get(key);
  if (cached) return cached;

  const math = createMathInstance(CALC_DEPS, {
    number: "BigNumber",
    precision,
  });

  if (angleMode !== "RAD") {
    const factor = angleMode === "DEG" ? 180 : 200; // GRAD uses 200 grads per pi
    const toRad = (x: any) => math.multiply(x, math.divide(math.pi as any, factor));
    const fromRad = (x: any) => math.multiply(x, math.divide(factor, math.pi as any));

    const overrides: Record<string, any> = {};
    trigDirect.forEach((name) => {
      const orig = (math as any)[name];
      overrides[name] = (x: any) => orig(toRad(x));
    });
    trigInverse.forEach((name) => {
      const orig = (math as any)[name];
      overrides[name] = (x: any) => fromRad(orig(x));
    });
    math.import(overrides, { override: true });
  }

  instanceCache.set(key, math);
  return math;
}

export interface EvalResult {
  value: any;
  display: string;
  raw: string;
}

/** Pre-process a human friendly expression into something mathjs can parse. */
export function preprocessExpression(input: string): string {
  let expr = input;

  // Friendly symbols -> mathjs operators
  expr = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "pi")
    .replace(/√\(/g, "sqrt(")
    .replace(/∛\(/g, "cbrt(")
    .replace(/\^\^/g, "^");

  // Percent handling: turn "n%" into "(n/100)" for every numeric/closing-paren
  // token immediately preceding a % sign.
  expr = expr.replace(/(\d+(?:\.\d+)?|\))%/g, "($1/100)");

  // Implicit multiplication: 2pi -> 2*pi, 2(3) -> 2*(3), )( -> )*(
  expr = expr
    .replace(/(\d)(pi|e|ans)\b/gi, "$1*$2")
    .replace(/(\d)\(/g, "$1*(")
    .replace(/\)(\d)/g, ")*$1")
    .replace(/\)\(/g, ")*(");

  return expr;
}

export function formatResult(math: MathJsInstance, value: any, sigFigs = 14): string {
  try {
    if (value === undefined || value === null) return "";
    if (typeof value === "object" && value.isMatrix) {
      return math.format(value, { precision: sigFigs });
    }
    return math.format(value, { precision: sigFigs, notation: "auto" } as any);
  } catch {
    return String(value);
  }
}

export function evaluateExpression(
  math: MathJsInstance,
  expression: string,
  scope: Record<string, any>
): EvalResult {
  const processed = preprocessExpression(expression);
  const value = math.evaluate(processed, scope);
  const display = formatResult(math, value);
  return { value, display, raw: processed };
}

export const CONSTANT_BUTTONS = [
  { label: "π", value: "π" },
  { label: "e", value: "e" },
];
