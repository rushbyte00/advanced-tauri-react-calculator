import { useCallback, useEffect, useRef, useState } from "react";
import { getGeneralMath } from "../lib/mathjs";
import { Plus, Trash2, RotateCcw } from "lucide-react";

/** Compiled expressions are reused, so panning and zooming never re-parse. */
const compiledCache = new Map<string, { evaluate: (scope: { x: number }) => unknown }>();

function getCompiled(expr: string) {
  const cached = compiledCache.get(expr);
  if (cached) return cached;
  const compiled = getGeneralMath().compile(expr) as unknown as {
    evaluate: (scope: { x: number }) => unknown;
  };
  if (compiledCache.size > 100) compiledCache.clear();
  compiledCache.set(expr, compiled);
  return compiled;
}

const PALETTE = ["#818cf8", "#f472b6", "#34d399", "#fbbf24", "#60a5fa", "#f87171"];

interface PlotFn {
  id: string;
  expr: string;
  color: string;
  visible: boolean;
  error?: string;
}

interface Viewport {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

const DEFAULT_VIEWPORT: Viewport = { xmin: -10, xmax: 10, ymin: -10, ymax: 10 };

export default function GraphingCalculator() {
  const [functions, setFunctions] = useState<PlotFn[]>([
    { id: "f1", expr: "sin(x)", color: PALETTE[0], visible: true },
  ]);
  const [viewport, setViewport] = useState<Viewport>(DEFAULT_VIEWPORT);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ x: number; y: number } | null>(null);
  const frameRef = useRef(0);

  const addFunction = () => {
    const nextColor = PALETTE[functions.length % PALETTE.length];
    setFunctions((prev) => [
      ...prev,
      { id: `f${Date.now()}`, expr: "", color: nextColor, visible: true },
    ]);
  };

  const updateFunction = (id: string, expr: string) => {
    setFunctions((prev) => prev.map((f) => (f.id === id ? { ...f, expr } : f)));
  };

  const removeFunction = (id: string) => {
    setFunctions((prev) => prev.filter((f) => f.id !== id));
  };

  const toggleVisible = (id: string) => {
    setFunctions((prev) => prev.map((f) => (f.id === id ? { ...f, visible: !f.visible } : f)));
  };

  const resetView = () => setViewport(DEFAULT_VIEWPORT);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const dpr = window.devicePixelRatio || 1;
    const width = container.clientWidth;
    const height = 320;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const { xmin, xmax, ymin, ymax } = viewport;
    const sx = (x: number) => ((x - xmin) / (xmax - xmin)) * width;
    const sy = (y: number) => height - ((y - ymin) / (ymax - ymin)) * height;

    // background
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.fillRect(0, 0, width, height);

    // grid
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.lineWidth = 1;
    const xStep = niceStep((xmax - xmin) / 10);
    const yStep = niceStep((ymax - ymin) / 8);
    for (let gx = Math.ceil(xmin / xStep) * xStep; gx <= xmax; gx += xStep) {
      ctx.beginPath();
      ctx.moveTo(sx(gx), 0);
      ctx.lineTo(sx(gx), height);
      ctx.stroke();
    }
    for (let gy = Math.ceil(ymin / yStep) * yStep; gy <= ymax; gy += yStep) {
      ctx.beginPath();
      ctx.moveTo(0, sy(gy));
      ctx.lineTo(width, sy(gy));
      ctx.stroke();
    }

    // axes
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx(0), 0);
    ctx.lineTo(sx(0), height);
    ctx.moveTo(0, sy(0));
    ctx.lineTo(width, sy(0));
    ctx.stroke();

    // axis labels
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.font = "10px ui-sans-serif, system-ui";
    for (let gx = Math.ceil(xmin / xStep) * xStep; gx <= xmax; gx += xStep) {
      if (Math.abs(gx) < xStep / 100) continue;
      ctx.fillText(formatTick(gx), sx(gx) + 2, sy(0) - 2);
    }
    for (let gy = Math.ceil(ymin / yStep) * yStep; gy <= ymax; gy += yStep) {
      if (Math.abs(gy) < yStep / 100) continue;
      ctx.fillText(formatTick(gy), sx(0) + 2, sy(gy) - 2);
    }

    // functions
    functions.forEach((fn) => {
      if (!fn.visible || !fn.expr.trim()) return;
      try {
        const compiled = getCompiled(fn.expr);
        ctx.strokeStyle = fn.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        let started = false;
        let prevY: number | null = null;
        for (let px = 0; px <= width; px += 1) {
          const x = xmin + (px / width) * (xmax - xmin);
          let y: number;
          try {
            y = compiled.evaluate({ x }) as number;
            if (typeof y !== "number" || Number.isNaN(y) || !Number.isFinite(y)) {
              started = false;
              prevY = null;
              continue;
            }
          } catch {
            started = false;
            prevY = null;
            continue;
          }
          const py = sy(y);
          if (prevY !== null && Math.abs(py - prevY) > height * 1.5) {
            started = false;
          }
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
          prevY = py;
        }
        ctx.stroke();
      } catch {
        /* invalid expression, skip */
      }
    });
  }, [functions, viewport]);

  // Redraw at most once per animation frame, simply by re-running draw().
  const scheduleDraw = useCallback(() => {
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      draw();
    });
  }, [draw]);

  useEffect(() => {
    draw(); // paint now (also covers a hidden tab, where rAF is paused)
    scheduleDraw(); // and once more after layout settles
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
    };
  }, [scheduleDraw]);

  // Follow container size changes (window resize AND layout changes).
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() => scheduleDraw());
    observer.observe(container);
    return () => observer.disconnect();
  }, [scheduleDraw]);

  // Zoom on wheel. A native listener is used because React's onWheel is
  // passive, so it cannot stop the page from scrolling while zooming.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    function onWheel(e: WheelEvent) {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 1.1 : 0.9;
      setViewport((v) => {
        const cx = (v.xmin + v.xmax) / 2;
        const cy = (v.ymin + v.ymax) / 2;
        const w = (v.xmax - v.xmin) * factor;
        const h = (v.ymax - v.ymin) * factor;
        return { xmin: cx - w / 2, xmax: cx + w / 2, ymin: cy - h / 2, ymax: cy + h / 2 };
      });
    }
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, []);

  function handleMouseDown(e: React.MouseEvent<HTMLCanvasElement>) {
    dragState.current = { x: e.clientX, y: e.clientY };
  }
  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    if (!dragState.current || !containerRef.current) return;
    const dx = e.clientX - dragState.current.x;
    const dy = e.clientY - dragState.current.y;
    dragState.current = { x: e.clientX, y: e.clientY };
    const width = containerRef.current.clientWidth;
    const height = 320;
    setViewport((v) => {
      const xRange = v.xmax - v.xmin;
      const yRange = v.ymax - v.ymin;
      const dxUnits = (dx / width) * xRange;
      const dyUnits = (dy / height) * yRange;
      return {
        xmin: v.xmin - dxUnits,
        xmax: v.xmax - dxUnits,
        ymin: v.ymin + dyUnits,
        ymax: v.ymax + dyUnits,
      };
    });
  }
  function handleMouseUp() {
    dragState.current = null;
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex flex-col gap-2">
        {functions.map((fn) => (
          <div key={fn.id} className="flex items-center gap-2">
            <button
              onClick={() => toggleVisible(fn.id)}
              className="h-7 w-7 shrink-0 rounded-md border border-white/10"
              style={{ background: fn.visible ? fn.color : "transparent" }}
              title="Toggle visibility"
            />
            <span className="text-slate-400 text-sm">y =</span>
            <input
              value={fn.expr}
              onChange={(e) => updateFunction(fn.id, e.target.value)}
              placeholder="e.g. sin(x) * x"
              className="flex-1 min-w-0 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white outline-none focus:border-indigo-400 font-mono"
            />
            <button
              onClick={() => removeFunction(fn.id)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-rose-500/20 text-rose-300"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        <div className="flex gap-2">
          <button
            onClick={addFunction}
            className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300"
          >
            <Plus size={14} /> Add function
          </button>
          <button
            onClick={resetView}
            className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300"
          >
            <RotateCcw size={14} /> Reset view
          </button>
        </div>
      </div>

      <div ref={containerRef} className="w-full rounded-2xl overflow-hidden border border-white/5">
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="cursor-grab active:cursor-grabbing block"
        />
      </div>
      <p className="text-[11px] text-slate-500 text-center">Scroll to zoom · Drag to pan</p>
    </div>
  );
}

function niceStep(raw: number): number {
  if (raw <= 0) return 1;
  const exp = Math.floor(Math.log10(raw));
  const base = raw / Math.pow(10, exp);
  let niceBase = 1;
  if (base >= 5) niceBase = 10;
  else if (base >= 2) niceBase = 5;
  else if (base >= 1) niceBase = 2;
  return niceBase * Math.pow(10, exp);
}

function formatTick(v: number): string {
  const rounded = Math.round(v * 1000) / 1000;
  return Math.abs(rounded) < 0.0001 ? "0" : rounded.toString();
}
