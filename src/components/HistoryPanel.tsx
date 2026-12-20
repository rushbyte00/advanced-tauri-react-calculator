import { AnimatePresence, motion } from "framer-motion";
import { X, Trash2, History as HistoryIcon } from "lucide-react";
import { useHistoryContext } from "../context/HistoryContext";

interface HistoryPanelProps {
  open: boolean;
  onClose: () => void;
}

export default function HistoryPanel({ open, onClose }: HistoryPanelProps) {
  const { history, clearHistory, removeEntry } = useHistoryContext();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-sm bg-slate-900/95 border-l border-white/10 z-50 flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <div className="flex items-center gap-2 text-slate-200 font-semibold">
                <HistoryIcon size={18} /> History
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={clearHistory}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-rose-300"
                  title="Clear all"
                >
                  <Trash2 size={16} />
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
              {history.length === 0 && (
                <p className="text-sm text-slate-500 text-center mt-10">No calculations yet.</p>
              )}
              {history.map((entry) => (
                <motion.div
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group rounded-xl bg-white/5 border border-white/5 px-3 py-2.5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500 uppercase tracking-wide">{entry.mode}</div>
                      <div className="text-sm text-slate-400 font-mono truncate">{entry.expression}</div>
                      <div className="text-lg text-white font-semibold font-mono truncate">{entry.result}</div>
                    </div>
                    <button
                      onClick={() => removeEntry(entry.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-white/10 text-slate-500 hover:text-rose-300 shrink-0"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
