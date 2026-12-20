import { useState } from "react";
import { HistoryProvider } from "./context/HistoryContext";
import TabNav from "./components/TabNav";
import CalculatorView from "./components/CalculatorView";
import ProgrammerCalculator from "./components/ProgrammerCalculator";
import UnitConverter from "./components/UnitConverter";
import GraphingCalculator from "./components/GraphingCalculator";
import MatrixCalculator from "./components/MatrixCalculator";
import HistoryPanel from "./components/HistoryPanel";
import type { CalcMode } from "./types";
import { Sigma } from "lucide-react";

export default function App() {
  const [mode, setMode] = useState<CalcMode>("standard");
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <HistoryProvider>
      <div className="min-h-screen w-full bg-[#0b0d16] text-slate-100 relative overflow-x-hidden">
        {/* Ambient background */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
          <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-fuchsia-600/15 blur-3xl" />
          <div className="absolute top-1/3 right-1/4 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-10">
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-indigo-900/40">
                <Sigma size={22} className="text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                  SuperCalc Ultra
                </h1>
                <p className="text-[11px] sm:text-xs text-slate-500">
                  Precision engineering-grade calculator
                </p>
              </div>
            </div>
          </header>

          <div className="flex flex-col sm:flex-row gap-6 flex-1">
            <aside className="sm:w-56 shrink-0">
              <TabNav active={mode} onChange={setMode} />
            </aside>

            <main className="flex-1 min-w-0">
              <div className="rounded-3xl border border-white/5 bg-white/[0.02] backdrop-blur-xl p-4 sm:p-6 shadow-2xl shadow-black/40">
                {/* A plain keyed div with a CSS fade: switching tabs is
                    instant and can never wait on an exit animation. */}
                <div key={mode} className="animate-fade-in">
                  {mode === "standard" && (
                    <CalculatorView onOpenHistory={() => setHistoryOpen(true)} />
                  )}
                  {mode === "programmer" && <ProgrammerCalculator />}
                  {mode === "converter" && <UnitConverter />}
                  {mode === "graphing" && <GraphingCalculator />}
                  {mode === "matrix" && <MatrixCalculator />}
                </div>
              </div>
            </main>
          </div>

          <footer className="text-center text-[11px] text-slate-600 pb-2">
            Built for extreme precision · 64-digit arbitrary precision engine · Works fully offline
          </footer>
        </div>

        <HistoryPanel open={historyOpen} onClose={() => setHistoryOpen(false)} />
      </div>
    </HistoryProvider>
  );
}
