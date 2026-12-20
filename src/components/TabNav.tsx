import { memo } from "react";
import { Calculator, Binary, Ruler, LineChart, Grid3x3 } from "lucide-react";
import type { CalcMode } from "../types";
import { cn } from "../utils/cn";

interface TabNavProps {
  active: CalcMode;
  onChange: (mode: CalcMode) => void;
}

const TABS: { id: CalcMode; label: string; icon: typeof Calculator }[] = [
  { id: "standard", label: "Calculator", icon: Calculator },
  { id: "programmer", label: "Programmer", icon: Binary },
  { id: "converter", label: "Converter", icon: Ruler },
  { id: "graphing", label: "Graphing", icon: LineChart },
  { id: "matrix", label: "Matrix", icon: Grid3x3 },
];

export default memo(function TabNav({ active, onChange }: TabNavProps) {
  return (
    <nav className="flex sm:flex-col gap-1 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = active === tab.id || (active === "scientific" && tab.id === "standard");
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm transition-colors",
              isActive
                ? "bg-gradient-to-r from-indigo-500/20 to-fuchsia-500/10 text-white border border-indigo-400/30"
                : "text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent"
            )}
          >
            <Icon size={17} />
            <span className="sm:inline">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
});
