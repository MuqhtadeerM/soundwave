import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface ChipProps {
  children: ReactNode;
  onClick?: () => void;
  pressed?: boolean; // set for filter chips; omit for plain suggestion chips
  disabled?: boolean;
  icon?: LucideIcon;
}

export function Chip({
  children,
  onClick,
  pressed,
  disabled = false,
  icon: Icon,
}: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-40",
        pressed
          ? "border-accent bg-accent text-white"
          : "border-border bg-surface hover:bg-surface-2 disabled:hover:bg-surface",
      )}
    >
      {Icon ? <Icon className="size-4" aria-hidden /> : null}
      {children}
    </button>
  );
}
