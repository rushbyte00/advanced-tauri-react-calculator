import { useMemo, useState } from "react";
import {
  applyArith,
  applyBitwise,
  maskToWord,
  parseInBase,
  toBaseString,
  toSigned,
  formatBinaryGrouped,
  type ArithOp,
  type BitwiseOp,
  type NumBase,
  type WordSize,
} from "../lib/programmer";
import CalcButton from "./CalcButton";
import { Delete } from "lucide-react";
import { useHistoryContext } from "../context/HistoryContext";

type PendingOp = ArithOp | BitwiseOp | null;

const BASES: { label: string; value: NumBase }[] = [
  { label: "HEX", value: 16 },
  { label: "DEC", value: 10 },
  { label: "OCT", value: 8 },
  { label: "BIN", value: 2 },
];

export default function ProgrammerCalculator() {
  const [base, setBase] = useState<NumBase>(10);
  const [wordSize, setWordSize] = useState<WordSize>(32);
  const [entryStr, setEntryStr] = useState("0");
  const [accumulator, setAccumulator] = useState<bigint | null>(null);
  const [pendingOp, setPendingOp] = useState<PendingOp>(null);
  const [exprLabel, setExprLabel] = useState("");
  const [freshEntry, setFreshEntry] = useState(true);
  const { addEntry } = useHistoryContext();

  const currentValue = useMemo(() => maskToWord(parseInBase(entryStr, base), wordSize), [entryStr, base, wordSize]);

  function switchBase(nextBase: NumBase) {
    const str = toBaseString(currentValue, nextBase);
    setEntryStr(str);
    setBase(nextBase);
  }

  function inputDigit(d: string) {
    setEntryStr((prev) => {
      const base10Val = freshEntry ? "" : prev === "0" ? "" : prev;
      const next = (base10Val + d).slice(0, 32) || "0";
      return next;
    });
    setFreshEntry(false);
  }

  function clearAll() {
    setEntryStr("0");
    setAccumulator(null);
    setPendingOp(null);
    setExprLabel("");
    setFreshEntry(true);
  }

  function backspace() {
    setEntryStr((prev) => (prev.length > 1 ? prev.slice(0, -1) : "0"));
  }

  function chooseArith(op: ArithOp) {
    settleAndSetOp(op);
  }
  function chooseBitwise(op: BitwiseOp) {
    settleAndSetOp(op);
  }

  function settleAndSetOp(op: PendingOp) {
    setAccumulator((acc) => {
      let newAcc = currentValue;
      if (acc !== null && pendingOp) {
        try {
          newAcc = compute(acc, currentValue, pendingOp);
        } catch {
          newAcc = currentValue;
        }
      }
      setExprLabel(`${toBaseString(newAcc, base)} ${op}`);
      return newAcc;
    });
    setPendingOp(op);
    setFreshEntry(true);
  }

  function compute(a: bigint, b: bigint, op: PendingOp): bigint {
    if (!op) return b;
    if (["+", "-", "*", "/", "MOD"].includes(op)) {
      return applyArith(a, b, op as ArithOp, wordSize);
    }
    return applyBitwise(a, b, op as BitwiseOp, wordSize);
  }

  function equals() {
    if (pendingOp === null || accumulator === null) return;
    try {
      const result = compute(accumulator, currentValue, pendingOp);
      addEntry(`${exprLabel} ${toBaseString(currentValue, base)}`, toBaseString(result, base), "programmer");
      setEntryStr(toBaseString(result, base));
      setAccumulator(null);
      setPendingOp(null);
      setExprLabel("");
      setFreshEntry(true);
    } catch {
      setEntryStr("0");
    }
  }

  function not() {
    const mask = (1n << BigInt(wordSize)) - 1n;
    const result = (~currentValue) & mask;
    setEntryStr(toBaseString(result, base));
    setFreshEntry(true);
  }

  const hexDigits = ["A", "B", "C", "D", "E", "F"];
  const signedDecimal = toSigned(currentValue, wordSize);

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="inline-flex rounded-xl bg-white/5 p-1 border border-white/5">
          {([8, 16, 32, 64] as WordSize[]).map((w) => (
            <button
              key={w}
              onClick={() => setWordSize(w)}
              className={
                "px-2.5 py-1.5 text-[11px] sm:text-xs rounded-lg transition-colors " +
                (wordSize === w ? "bg-indigo-500 text-white shadow" : "text-slate-400 hover:text-slate-200")
              }
            >
              {w}-bit
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-black/30 border border-white/5 px-5 py-4 shadow-inner shadow-black/40 space-y-2">
        <div className="text-xs text-slate-500 font-mono h-4">{exprLabel}&nbsp;</div>
        <div className="text-right text-3xl sm:text-4xl font-semibold text-white font-mono break-all">
          {entryStr}
        </div>
        <div className="grid grid-cols-1 gap-1 pt-2 border-t border-white/5 text-xs sm:text-sm font-mono text-slate-400">
          <div className="flex justify-between"><span>HEX</span><span className="text-slate-200">{toBaseString(currentValue, 16)}</span></div>
          <div className="flex justify-between"><span>DEC</span><span className="text-slate-200">{signedDecimal.toString()}</span></div>
          <div className="flex justify-between"><span>OCT</span><span className="text-slate-200">{toBaseString(currentValue, 8)}</span></div>
          <div className="flex justify-between"><span>BIN</span><span className="text-slate-200 break-all">{formatBinaryGrouped(currentValue, wordSize)}</span></div>
        </div>
      </div>

      <div className="inline-flex rounded-xl bg-white/5 p-1 border border-white/5 w-full">
        {BASES.map((b) => (
          <button
            key={b.value}
            onClick={() => switchBase(b.value)}
            className={
              "flex-1 px-2.5 py-1.5 text-xs rounded-lg transition-colors " +
              (base === b.value ? "bg-fuchsia-500 text-white shadow" : "text-slate-400 hover:text-slate-200")
            }
          >
            {b.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-6 gap-2">
        {hexDigits.map((d) => (
          <CalcButton key={d} disabled={base < 16} onClick={() => inputDigit(d)}>
            {d}
          </CalcButton>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-2">
        <CalcButton variant="accent" onClick={() => chooseBitwise("AND")}>AND</CalcButton>
        <CalcButton variant="accent" onClick={() => chooseBitwise("OR")}>OR</CalcButton>
        <CalcButton variant="accent" onClick={() => chooseBitwise("XOR")}>XOR</CalcButton>
        <CalcButton variant="accent" onClick={not}>NOT</CalcButton>

        <CalcButton variant="accent" onClick={() => chooseBitwise("NAND")}>NAND</CalcButton>
        <CalcButton variant="accent" onClick={() => chooseBitwise("NOR")}>NOR</CalcButton>
        <CalcButton variant="accent" onClick={() => chooseBitwise("LSH")}>LSH</CalcButton>
        <CalcButton variant="accent" onClick={() => chooseBitwise("RSH")}>RSH</CalcButton>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <CalcButton variant="danger" onClick={clearAll}>AC</CalcButton>
        <CalcButton variant="operator" onClick={backspace}>
          <Delete size={16} className="mx-auto" />
        </CalcButton>
        <CalcButton variant="operator" onClick={() => chooseArith("MOD")}>MOD</CalcButton>
        <CalcButton variant="operator" onClick={() => chooseArith("/")}>÷</CalcButton>

        <CalcButton disabled={base < 10} onClick={() => inputDigit("7")}>7</CalcButton>
        <CalcButton disabled={base < 10} onClick={() => inputDigit("8")}>8</CalcButton>
        <CalcButton disabled={base < 10} onClick={() => inputDigit("9")}>9</CalcButton>
        <CalcButton variant="operator" onClick={() => chooseArith("*")}>×</CalcButton>

        <CalcButton disabled={base < 8} onClick={() => inputDigit("4")}>4</CalcButton>
        <CalcButton disabled={base < 8} onClick={() => inputDigit("5")}>5</CalcButton>
        <CalcButton disabled={base < 8} onClick={() => inputDigit("6")}>6</CalcButton>
        <CalcButton variant="operator" onClick={() => chooseArith("-")}>−</CalcButton>

        <CalcButton onClick={() => inputDigit("1")}>1</CalcButton>
        <CalcButton onClick={() => inputDigit("2")}>2</CalcButton>
        <CalcButton onClick={() => inputDigit("3")}>3</CalcButton>
        <CalcButton variant="operator" onClick={() => chooseArith("+")}>+</CalcButton>

        <CalcButton span={3} onClick={() => inputDigit("0")}>0</CalcButton>
        <CalcButton variant="equals" onClick={equals}>=</CalcButton>
      </div>
    </div>
  );
}
