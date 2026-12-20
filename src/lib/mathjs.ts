import {
  create,
  type MathJsInstance,
  BigNumberDependencies,
  evaluateDependencies,
  compileDependencies,
  formatDependencies,
  matrixDependencies,
  addDependencies,
  addScalarDependencies,
  subtractDependencies,
  multiplyDependencies,
  multiplyScalarDependencies,
  divideDependencies,
  divideScalarDependencies,
  powDependencies,
  modDependencies,
  unaryMinusDependencies,
  unaryPlusDependencies,
  factorialDependencies,
  absDependencies,
  sqrtDependencies,
  cbrtDependencies,
  expDependencies,
  logDependencies,
  log10Dependencies,
  sinDependencies,
  cosDependencies,
  tanDependencies,
  asinDependencies,
  acosDependencies,
  atanDependencies,
  sinhDependencies,
  coshDependencies,
  tanhDependencies,
  piDependencies,
  eDependencies,
  unitDependencies,
  detDependencies,
  invDependencies,
  transposeDependencies,
} from "mathjs";

/**
 * Only the mathjs parts this app uses are pulled in. A full `create(all)` copy
 * is around 1 MB of JavaScript; this build keeps the parser, big numbers,
 * units, matrices and the calculator functions, and drops the rest
 * (statistics, sets, geometry, random, symbolic algebra, ...).
 */

/** Numbers, units, matrices and graph expressions (no BigNumber). */
const GENERAL_DEPS = {
  unitDependencies,
  compileDependencies,
  formatDependencies,
  matrixDependencies,
  addDependencies,
  addScalarDependencies,
  subtractDependencies,
  multiplyDependencies,
  multiplyScalarDependencies,
  divideDependencies,
  divideScalarDependencies,
  powDependencies,
  modDependencies,
  unaryMinusDependencies,
  unaryPlusDependencies,
  absDependencies,
  sqrtDependencies,
  cbrtDependencies,
  expDependencies,
  logDependencies,
  log10Dependencies,
  sinDependencies,
  cosDependencies,
  tanDependencies,
  asinDependencies,
  acosDependencies,
  atanDependencies,
  sinhDependencies,
  coshDependencies,
  tanhDependencies,
  piDependencies,
  eDependencies,
  detDependencies,
  invDependencies,
  transposeDependencies,
};

/** The main calculator: full expressions with BigNumber arithmetic. */
export const CALC_DEPS = {
  ...GENERAL_DEPS,
  BigNumberDependencies,
  evaluateDependencies,
  factorialDependencies,
};

export function createMathInstance(
  deps: Record<string, unknown>,
  config: Record<string, unknown> = {}
): MathJsInstance {
  return create(deps as any, config as any) as MathJsInstance;
}

let generalMath: MathJsInstance | null = null;

/**
 * One shared instance for unit conversion, graphing and matrices.
 * It is built on first use, so the app start does not pay for it.
 */
export function getGeneralMath(): MathJsInstance {
  if (!generalMath) {
    generalMath = createMathInstance(GENERAL_DEPS);
  }
  return generalMath;
}
