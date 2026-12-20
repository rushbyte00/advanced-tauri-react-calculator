export type NumBase = 2 | 8 | 10 | 16;
export type WordSize = 8 | 16 | 32 | 64;

export const BASE_DIGITS: Record<NumBase, string> = {
  2: "01",
  8: "01234567",
  10: "0123456789",
  16: "0123456789ABCDEF",
};

export function isValidDigitForBase(digit: string, base: NumBase): boolean {
  return BASE_DIGITS[base].includes(digit.toUpperCase());
}

export function parseInBase(str: string, base: NumBase): bigint {
  if (!str) return 0n;
  let result = 0n;
  const b = BigInt(base);
  for (const ch of str.toUpperCase()) {
    const digitValue = BASE_DIGITS[16].indexOf(ch);
    if (digitValue === -1 || digitValue >= base) continue;
    result = result * b + BigInt(digitValue);
  }
  return result;
}

export function wordMask(wordSize: WordSize): bigint {
  return (1n << BigInt(wordSize)) - 1n;
}

/** Wrap a (possibly negative / overflowing) bigint into the unsigned range of wordSize bits. */
export function maskToWord(value: bigint, wordSize: WordSize): bigint {
  const mask = wordMask(wordSize);
  let v = value & mask;
  if (v < 0n) v += mask + 1n;
  return v;
}

/** Interpret an unsigned word-sized bigint as a two's complement signed value. */
export function toSigned(value: bigint, wordSize: WordSize): bigint {
  const masked = maskToWord(value, wordSize);
  const signBit = 1n << BigInt(wordSize - 1);
  return masked >= signBit ? masked - (signBit << 1n) : masked;
}

export function toBaseString(value: bigint, base: NumBase): string {
  const unsigned = value < 0n ? value : value;
  if (unsigned === 0n) return "0";
  const digits = BASE_DIGITS[16];
  let n = value < 0n ? -value : value;
  let out = "";
  const b = BigInt(base);
  while (n > 0n) {
    out = digits[Number(n % b)] + out;
    n /= b;
  }
  return (value < 0n ? "-" : "") + (out || "0");
}

export function formatBinaryGrouped(value: bigint, wordSize: WordSize): string {
  const masked = maskToWord(value, wordSize);
  let bin = masked.toString(2).padStart(wordSize, "0");
  return bin.replace(/(.{4})(?=.)/g, "$1 ");
}

export type BitwiseOp = "AND" | "OR" | "XOR" | "NAND" | "NOR" | "XNOR" | "LSH" | "RSH" | "RSHA";

export function applyBitwise(a: bigint, b: bigint, op: BitwiseOp, wordSize: WordSize): bigint {
  const mask = wordMask(wordSize);
  const ua = maskToWord(a, wordSize);
  const ub = maskToWord(b, wordSize);
  switch (op) {
    case "AND":
      return ua & ub;
    case "OR":
      return ua | ub;
    case "XOR":
      return ua ^ ub;
    case "NAND":
      return ~(ua & ub) & mask;
    case "NOR":
      return ~(ua | ub) & mask;
    case "XNOR":
      return ~(ua ^ ub) & mask;
    case "LSH":
      return (ua << ub) & mask;
    case "RSH":
      return ua >> ub;
    case "RSHA": {
      const signed = toSigned(ua, wordSize);
      return maskToWord(signed >> ub, wordSize);
    }
    default:
      return ua;
  }
}

export type ArithOp = "+" | "-" | "*" | "/" | "MOD";

export function applyArith(a: bigint, b: bigint, op: ArithOp, wordSize: WordSize): bigint {
  let result: bigint;
  switch (op) {
    case "+":
      result = a + b;
      break;
    case "-":
      result = a - b;
      break;
    case "*":
      result = a * b;
      break;
    case "/":
      if (b === 0n) throw new Error("Division by zero");
      result = a / b;
      break;
    case "MOD":
      if (b === 0n) throw new Error("Division by zero");
      result = a % b;
      break;
    default:
      result = a;
  }
  return maskToWord(result, wordSize);
}
