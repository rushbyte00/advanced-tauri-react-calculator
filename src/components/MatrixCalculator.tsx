import { useMemo, useState } from "react";
import { getGeneralMath } from "../lib/mathjs";

type Grid = string[][];

function makeGrid(rows: number, cols: number, prev?: Grid): Grid {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => prev?.[r]?.[c] ?? "0")
  );
}

function toNumbers(grid: Grid): number[][] {
  return grid.map((row) => row.map((v) => (v.trim() === "" ? 0 : parseFloat(v))));
}

type Op = "add" | "sub" | "mul" | "detA" | "invA" | "transA" | "detB" | "invB" | "transB";

export default function MatrixCalculator() {
  const math = useMemo(getGeneralMath, []);
  const [rowsA, setRowsA] = useState(2);
  const [colsA, setColsA] = useState(2);
  const [rowsB, setRowsB] = useState(2);
  const [colsB, setColsB] = useState(2);
  const [gridA, setGridA] = useState<Grid>(makeGrid(2, 2));
  const [gridB, setGridB] = useState<Grid>(makeGrid(2, 2));
  const [op, setOp] = useState<Op>("add");

  function resizeA(r: number, c: number) {
    setRowsA(r);
    setColsA(c);
    setGridA((g) => makeGrid(r, c, g));
  }
  function resizeB(r: number, c: number) {
    setRowsB(r);
    setColsB(c);
    setGridB((g) => makeGrid(r, c, g));
  }

  const { result, error } = useMemo(() => {
    try {
      const A = math.matrix(toNumbers(gridA));
      const B = math.matrix(toNumbers(gridB));
      let res: any;
      switch (op) {
        case "add":
          res = math.add(A, B);
          break;
        case "sub":
          res = math.subtract(A, B);
          break;
        case "mul":
          res = math.multiply(A, B);
          break;
        case "detA":
          res = math.det(A);
          break;
        case "invA":
          res = math.inv(A);
          break;
        case "transA":
          res = math.transpose(A);
          break;
        case "detB":
          res = math.det(B);
          break;
        case "invB":
          res = math.inv(B);
          break;
        case "transB":
          res = math.transpose(B);
          break;
      }
      return { result: res, error: null };
    } catch (e: any) {
      return { result: null, error: e.message || "Cannot compute" };
    }
  }, [gridA, gridB, op, math]);

  function renderGrid(grid: Grid, setGrid: (g: Grid) => void) {
    return (
      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${grid[0]?.length ?? 1}, minmax(0,1fr))` }}
      >
        {grid.map((row, r) =>
          row.map((val, c) => (
            <input
              key={`${r}-${c}`}
              value={val}
              onChange={(e) => {
                const next = grid.map((rr) => [...rr]);
                next[r][c] = e.target.value;
                setGrid(next);
              }}
              className="w-full rounded-lg bg-white/5 border border-white/10 px-2 py-1.5 text-center text-sm text-white outline-none focus:border-indigo-400"
            />
          ))
        )}
      </div>
    );
  }

  function renderResult() {
    if (error) return <div className="text-rose-400 text-sm">{error}</div>;
    if (result === null || result === undefined) return null;
    if (typeof result === "number") {
      return <div className="text-2xl font-semibold text-white">{math.format(result, { precision: 10 })}</div>;
    }
    const arr: number[][] = result.toArray ? result.toArray() : result;
    return (
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${arr[0]?.length ?? 1}, minmax(0,1fr))` }}>
        {arr.flatMap((row, r) =>
          row.map((val, c) => (
            <div
              key={`${r}-${c}`}
              className="rounded-lg bg-indigo-500/10 border border-indigo-400/20 px-2 py-1.5 text-center text-sm text-indigo-200 font-mono"
            >
              {math.format(val, { precision: 6 })}
            </div>
          ))
        )}
      </div>
    );
  }

  const SizeControl = ({
    rows,
    cols,
    onChange,
  }: {
    rows: number;
    cols: number;
    onChange: (r: number, c: number) => void;
  }) => (
    <div className="flex items-center gap-2 text-xs text-slate-400">
      <span>Size</span>
      <select
        value={rows}
        onChange={(e) => onChange(Number(e.target.value), cols)}
        className="rounded-lg bg-white/5 border border-white/10 px-1.5 py-1 text-slate-200"
      >
        {[1, 2, 3, 4].map((n) => (
          <option key={n} value={n} className="bg-slate-800">{n}</option>
        ))}
      </select>
      <span>×</span>
      <select
        value={cols}
        onChange={(e) => onChange(rows, Number(e.target.value))}
        className="rounded-lg bg-white/5 border border-white/10 px-1.5 py-1 text-slate-200"
      >
        {[1, 2, 3, 4].map((n) => (
          <option key={n} value={n} className="bg-slate-800">{n}</option>
        ))}
      </select>
    </div>
  );

  const opButtons: { id: Op; label: string }[] = [
    { id: "add", label: "A + B" },
    { id: "sub", label: "A − B" },
    { id: "mul", label: "A × B" },
    { id: "detA", label: "det(A)" },
    { id: "invA", label: "A⁻¹" },
    { id: "transA", label: "Aᵀ" },
    { id: "detB", label: "det(B)" },
    { id: "invB", label: "B⁻¹" },
    { id: "transB", label: "Bᵀ" },
  ];

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-black/30 border border-white/5 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-200">Matrix A</span>
            <SizeControl rows={rowsA} cols={colsA} onChange={resizeA} />
          </div>
          {renderGrid(gridA, setGridA)}
        </div>
        <div className="rounded-2xl bg-black/30 border border-white/5 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-200">Matrix B</span>
            <SizeControl rows={rowsB} cols={colsB} onChange={resizeB} />
          </div>
          {renderGrid(gridB, setGridB)}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {opButtons.map((b) => (
          <button
            key={b.id}
            onClick={() => setOp(b.id)}
            className={
              "px-3 py-1.5 text-xs sm:text-sm rounded-xl border transition-colors " +
              (op === b.id
                ? "bg-indigo-500 border-indigo-400 text-white shadow"
                : "bg-white/5 border-white/5 text-slate-400 hover:text-slate-200")
            }
          >
            {b.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-black/30 border border-white/5 p-4 min-h-[88px] flex items-center">
        {renderResult()}
      </div>
    </div>
  );
}
