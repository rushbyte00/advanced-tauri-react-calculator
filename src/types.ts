export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  mode: string;
}

export type CalcMode =
  | "standard"
  | "scientific"
  | "programmer"
  | "converter"
  | "graphing"
  | "matrix";

export type ThemeMode = "dark" | "light";
