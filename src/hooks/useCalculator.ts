import { useCallback, useMemo, useRef, useState } from "react";
import { evaluateExpression, getMathInstance, type AngleMode } from "../lib/mathEngine";
import { useHistoryContext } from "../context/HistoryContext";

export interface UseCalculatorOptions {
  mode: string;
}

export function useCalculator({ mode }: UseCalculatorOptions) {
  const [expression, setExpression] = useState("");
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [angleMode, setAngleMode] = useState<AngleMode>("DEG");
  const [inverse, setInverse] = useState(false);
  const [memory, setMemory] = useState<number | null>(null);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const lastAnswer = useRef<any>(0);

  const { history, addEntry, clearHistory, removeEntry } = useHistoryContext();

  const math = useMemo(() => getMathInstance(angleMode), [angleMode]);

  const scope = useMemo(
    () => ({
      ans: lastAnswer.current,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [justEvaluated]
  );

  const tryPreview = useCallback(
    (expr: string) => {
      if (!expr.trim()) {
        setPreview("");
        return;
      }
      try {
        const { display } = evaluateExpression(math, expr, scope);
        setPreview(display);
      } catch {
        setPreview("");
      }
    },
    [math, scope]
  );

  const input = useCallback(
    (token: string) => {
      setError(null);
      setExpression((prev) => {
        const startsWithOperator = /^[+\-*/^%]/.test(token);
        // After pressing "=", chain off the previous result when continuing
        // with an operator; otherwise start a brand new expression.
        const base = justEvaluated ? (startsWithOperator ? result : "") : prev;
        const next = base + token;
        tryPreview(next);
        return next;
      });
      setJustEvaluated(false);
    },
    [justEvaluated, result, tryPreview]
  );

  const backspace = useCallback(() => {
    setError(null);
    setExpression((prev) => {
      const next = prev.slice(0, -1);
      tryPreview(next);
      return next;
    });
    setJustEvaluated(false);
  }, [tryPreview]);

  const clearAll = useCallback(() => {
    setExpression("");
    setPreview("");
    setResult("");
    setError(null);
    setJustEvaluated(false);
  }, []);

  const clearEntry = useCallback(() => {
    setExpression("");
    setPreview("");
    setError(null);
  }, []);

  const equals = useCallback(() => {
    if (!expression.trim()) return;
    try {
      const { value, display } = evaluateExpression(math, expression, scope);
      lastAnswer.current = value;
      setResult(display);
      setPreview("");
      addEntry(expression, display, mode);
      setJustEvaluated(true);
      setError(null);
    } catch (e: any) {
      setError("Invalid expression");
      setJustEvaluated(false);
    }
  }, [expression, math, scope, addEntry, mode]);

  const toggleSign = useCallback(() => {
    setExpression((prev) => {
      if (!prev) return prev;
      // Toggle sign of the trailing number / parenthesised group
      const match = prev.match(/(-?\d+\.?\d*)$/);
      if (match) {
        const num = match[1];
        const toggled = num.startsWith("-") ? num.slice(1) : `-${num}`;
        const next = prev.slice(0, prev.length - num.length) + toggled;
        tryPreview(next);
        return next;
      }
      const next = `(-1)*(${prev})`;
      tryPreview(next);
      return next;
    });
  }, [tryPreview]);

  const applyPercent = useCallback(() => {
    input("%");
  }, [input]);

  const memoryClear = useCallback(() => setMemory(null), []);
  const memoryRecall = useCallback(() => {
    if (memory !== null) input(`${memory}`);
  }, [memory, input]);
  const memoryAdd = useCallback(() => {
    try {
      const { value } = evaluateExpression(math, expression || result || "0", scope);
      const num = Number(math.format(value, { notation: "fixed" } as any));
      setMemory((m) => (m ?? 0) + num);
    } catch {
      /* ignore */
    }
  }, [expression, result, math, scope]);
  const memorySubtract = useCallback(() => {
    try {
      const { value } = evaluateExpression(math, expression || result || "0", scope);
      const num = Number(math.format(value, { notation: "fixed" } as any));
      setMemory((m) => (m ?? 0) - num);
    } catch {
      /* ignore */
    }
  }, [expression, result, math, scope]);
  const memoryStore = useCallback(() => {
    try {
      const { value } = evaluateExpression(math, expression || result || "0", scope);
      const num = Number(math.format(value, { notation: "fixed" } as any));
      setMemory(num);
    } catch {
      /* ignore */
    }
  }, [expression, result, math, scope]);

  const insertFunction = useCallback(
    (fn: string) => {
      input(`${fn}(`);
    },
    [input]
  );

  const useHistoryEntry = useCallback((expr: string) => {
    setExpression(expr);
    tryPreview(expr);
    setJustEvaluated(false);
  }, [tryPreview]);

  return {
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
    history,
    addEntry,
    clearHistory,
    removeEntry,
    useHistoryEntry,
    math,
  };
}
