import { useEffect, useState } from "react";
import { useCalculator } from "../hooks/useCalculator";
import Display from "./Display";
import CalcButton from "./CalcButton";
import type { AngleMode } from "../lib/mathEngine";
import { Delete, History as HistoryIcon } from "lucide-react";

interface CalculatorViewProps {
  onOpenHistory: () => void;
}

export default function CalculatorView({ onOpenHistory }: CalculatorViewProps) {
  const [scientific, setScientific] = useState(true);
  const calc = useCalculator({ mode: scientific ? "scientific" : "standard" });
  const {
    expression,
    preview,
    result,
    error,
    angleMode,
    setAngleMode,
    inverse,
    setInverse,
    memory,
    input,
    backspace,
    clearAll,
    clearEntry,
    equals,
    toggleSign,
    applyPercent,
    memoryClear,
    memoryRecall,
    memoryAdd,
    memorySubtract,
    memoryStore,
    insertFunction,
  } = calc;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const k = e.key;
      if (/^[0-9.]$/.test(k)) input(k);
      else if (["+", "-", "*", "/", "^", "(", ")", "%"].includes(k)) input(k);
      else if (k === "Enter" || k === "=") {
        e.preventDefault();
        equals();
      } else if (k === "Backspace") backspace();
      else if (k === "Escape") clearAll();
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [input, equals, backspace, clearAll]);

  const displayResult = preview && !error ? preview : result;

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="inline-flex rounded-xl bg-white/5 p-1 border border-white/5">
          {(["Basic", "Scientific"] as const).map((label) => (
            <button
              key={label}
              onClick={() => setScientific(label === "Scientific")}
              className={
                "px-3 py-1.5 text-xs sm:text-sm rounded-lg transition-colors " +
                ((label === "Scientific") === scientific
                  ? "bg-indigo-500 text-white shadow"
                  : "text-slate-400 hover:text-slate-200")
              }
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {scientific && (
            <div className="inline-flex rounded-xl bg-white/5 p-1 border border-white/5">
              {(["DEG", "RAD", "GRAD"] as AngleMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setAngleMode(m)}
                  className={
                    "px-2.5 py-1.5 text-[11px] sm:text-xs rounded-lg transition-colors " +
                    (angleMode === m
                      ? "bg-fuchsia-500 text-white shadow"
                      : "text-slate-400 hover:text-slate-200")
                  }
                >
                  {m}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={onOpenHistory}
            className="p-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-slate-300"
            title="History"
          >
            <HistoryIcon size={16} />
          </button>
        </div>
      </div>

      <Display
        expression={expression}
        result={displayResult}
        error={error}
        angleMode={scientific ? angleMode : undefined}
        memoryActive={memory !== null}
        caret
      />

      <div className="grid grid-cols-5 gap-2">
        <CalcButton variant="ghost" onClick={memoryClear}>MC</CalcButton>
        <CalcButton variant="ghost" onClick={memoryRecall}>MR</CalcButton>
        <CalcButton variant="ghost" onClick={memoryAdd}>M+</CalcButton>
        <CalcButton variant="ghost" onClick={memorySubtract}>M-</CalcButton>
        <CalcButton variant="ghost" onClick={memoryStore}>MS</CalcButton>
      </div>

      {scientific && (
        <div className="grid grid-cols-5 gap-2">
          <CalcButton
            variant="accent"
            onClick={() => setInverse((v) => !v)}
            className={inverse ? "ring-2 ring-fuchsia-400" : ""}
          >
            Inv
          </CalcButton>
          <CalcButton variant="accent" onClick={() => insertFunction(inverse ? "asin" : "sin")}>
            {inverse ? "sin⁻¹" : "sin"}
          </CalcButton>
          <CalcButton variant="accent" onClick={() => insertFunction(inverse ? "acos" : "cos")}>
            {inverse ? "cos⁻¹" : "cos"}
          </CalcButton>
          <CalcButton variant="accent" onClick={() => insertFunction(inverse ? "atan" : "tan")}>
            {inverse ? "tan⁻¹" : "tan"}
          </CalcButton>
          <CalcButton variant="accent" onClick={() => input("!")}>n!</CalcButton>

          <CalcButton variant="accent" onClick={() => insertFunction("sinh")}>sinh</CalcButton>
          <CalcButton variant="accent" onClick={() => insertFunction("cosh")}>cosh</CalcButton>
          <CalcButton variant="accent" onClick={() => insertFunction("tanh")}>tanh</CalcButton>
          <CalcButton variant="accent" onClick={() => insertFunction(inverse ? "log" : "log10")}>
            {inverse ? "10^x" : "log"}
          </CalcButton>
          <CalcButton variant="accent" onClick={() => insertFunction(inverse ? "exp" : "log")}>
            {inverse ? "eˣ" : "ln"}
          </CalcButton>

          <CalcButton variant="accent" onClick={() => input("pi")}>π</CalcButton>
          <CalcButton variant="accent" onClick={() => input("e")}>e</CalcButton>
          <CalcButton variant="accent" onClick={() => input("^2")}>x²</CalcButton>
          <CalcButton variant="accent" onClick={() => input("^3")}>x³</CalcButton>
          <CalcButton variant="accent" onClick={() => input("^")}>xʸ</CalcButton>

          <CalcButton variant="accent" onClick={() => insertFunction("sqrt")}>√</CalcButton>
          <CalcButton variant="accent" onClick={() => insertFunction("cbrt")}>∛</CalcButton>
          <CalcButton variant="accent" onClick={() => input("1/(")}>1/x</CalcButton>
          <CalcButton variant="accent" onClick={() => input("mod")}>mod</CalcButton>
          <CalcButton variant="accent" onClick={() => input("abs(")}>|x|</CalcButton>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2">
        <CalcButton variant="danger" onClick={clearAll}>AC</CalcButton>
        <CalcButton variant="danger" onClick={clearEntry}>CE</CalcButton>
        <CalcButton variant="operator" onClick={backspace}>
          <Delete size={16} className="mx-auto" />
        </CalcButton>
        <CalcButton variant="operator" onClick={() => input("/")}>÷</CalcButton>

        <CalcButton onClick={() => input("7")}>7</CalcButton>
        <CalcButton onClick={() => input("8")}>8</CalcButton>
        <CalcButton onClick={() => input("9")}>9</CalcButton>
        <CalcButton variant="operator" onClick={() => input("*")}>×</CalcButton>

        <CalcButton onClick={() => input("4")}>4</CalcButton>
        <CalcButton onClick={() => input("5")}>5</CalcButton>
        <CalcButton onClick={() => input("6")}>6</CalcButton>
        <CalcButton variant="operator" onClick={() => input("-")}>−</CalcButton>

        <CalcButton onClick={() => input("1")}>1</CalcButton>
        <CalcButton onClick={() => input("2")}>2</CalcButton>
        <CalcButton onClick={() => input("3")}>3</CalcButton>
        <CalcButton variant="operator" onClick={() => input("+")}>+</CalcButton>

        <CalcButton onClick={toggleSign}>±</CalcButton>
        <CalcButton onClick={() => input("0")}>0</CalcButton>
        <CalcButton onClick={() => input(".")}>.</CalcButton>
        <CalcButton variant="equals" onClick={equals}>=</CalcButton>

        <CalcButton variant="ghost" onClick={() => input("(")}>(</CalcButton>
        <CalcButton variant="ghost" onClick={() => input(")")}>)</CalcButton>
        <CalcButton variant="ghost" onClick={applyPercent}>%</CalcButton>
        <CalcButton variant="ghost" onClick={() => input("ans")}>Ans</CalcButton>
      </div>
    </div>
  );
}
