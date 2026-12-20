interface DisplayProps {
  expression: string;
  result: string;
  error?: string | null;
  angleMode?: string;
  memoryActive?: boolean;
  caret?: boolean;
}

export default function Display({
  expression,
  result,
  error,
  angleMode,
  memoryActive,
  caret = false,
}: DisplayProps) {
  return (
    <div className="relative w-full rounded-2xl bg-black/30 border border-white/5 px-5 py-4 sm:px-6 sm:py-5 shadow-inner shadow-black/40 overflow-hidden">
      <div className="flex items-center justify-between mb-1 h-4">
        <div className="flex gap-2 text-[10px] uppercase tracking-wider text-slate-500">
          {angleMode && <span className="px-1.5 py-0.5 rounded bg-white/5">{angleMode}</span>}
          {memoryActive && <span className="px-1.5 py-0.5 rounded bg-white/5">M</span>}
        </div>
      </div>
      <div className="w-full overflow-x-auto scrollbar-none">
        <div className="min-h-[1.5rem] text-right text-sm sm:text-base text-slate-400 font-mono whitespace-nowrap">
          {expression || "\u00A0"}
          {caret && <span className="inline-block w-[2px] h-4 bg-slate-400/70 ml-0.5 align-middle animate-pulse" />}
        </div>
      </div>
      {/* No exit animation here: the preview must appear the instant a key
          is pressed, which a queued animation would delay. */}
      <div className="w-full overflow-x-auto scrollbar-none mt-1">
        <div
          className={
            "text-right font-semibold whitespace-nowrap tracking-tight " +
            (error
              ? "text-rose-400 text-lg sm:text-xl"
              : "text-white text-3xl sm:text-4xl")
          }
        >
          {error ?? (result || "0")}
        </div>
      </div>
    </div>
  );
}
