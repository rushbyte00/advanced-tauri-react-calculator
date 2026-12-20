import { useCallback, useEffect, useState } from "react";
import type { HistoryEntry } from "../types";

const STORAGE_KEY = "supercalc.history.v1";
const MAX_ENTRIES = 200;

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, MAX_ENTRIES)));
    } catch {
      /* ignore quota errors */
    }
  }, [history]);

  const addEntry = useCallback((expression: string, result: string, mode: string) => {
    setHistory((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        expression,
        result,
        timestamp: Date.now(),
        mode,
      },
      ...prev,
    ].slice(0, MAX_ENTRIES));
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  const removeEntry = useCallback((id: string) => {
    setHistory((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return { history, addEntry, clearHistory, removeEntry };
}
