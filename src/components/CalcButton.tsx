import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export type ButtonVariant =
  | "default"
  | "operator"
  | "accent"
  | "danger"
  | "ghost"
  | "equals";

interface CalcButtonProps {
  children: ReactNode;
  onClick: () => void;
  variant?: ButtonVariant;
  className?: string;
  title?: string;
  span?: number;
  disabled?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  default:
    "bg-white/5 hover:bg-white/10 text-slate-100 border border-white/5 active:bg-white/15",
  operator:
    "bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-400/20 active:bg-indigo-500/35",
  accent:
    "bg-fuchsia-500/10 hover:bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/20 active:bg-fuchsia-500/30",
  danger:
    "bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-400/20 active:bg-rose-500/30",
  ghost:
    "bg-transparent hover:bg-white/5 text-slate-300 border border-transparent",
  equals:
    "bg-gradient-to-br from-violet-500 to-indigo-600 hover:from-violet-400 hover:to-indigo-500 text-white shadow-lg shadow-indigo-900/40 border border-white/10",
};

/**
 * A plain button with a CSS press effect. It replaces the previous Framer
 * Motion button: the keypad has ~70 buttons, and CSS keeps every press cheap.
 */
export default function CalcButton({
  children,
  onClick,
  variant = "default",
  className,
  title,
  span,
  disabled,
}: CalcButtonProps) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "select-none rounded-xl text-sm sm:text-base font-medium py-3 sm:py-3.5 transition-[background-color,transform] duration-150",
        "active:scale-[0.95] motion-reduce:active:scale-100",
        "disabled:opacity-30 disabled:cursor-not-allowed disabled:active:scale-100",
        variantClasses[variant],
        span === 2 && "col-span-2",
        span === 3 && "col-span-3",
        span === 4 && "col-span-4",
        className
      )}
    >
      {children}
    </button>
  );
}
