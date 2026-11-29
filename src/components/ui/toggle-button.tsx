import { cn } from "@/lib/utils/cn";

interface ToggleButtonProps {
  pressed: boolean;
  onClick: () => void;
  offLabel: string; // e.g. "Follow"
  onLabel: string; // e.g. "Following"
}

export function ToggleButton({
  pressed,
  onClick,
  offLabel,
  onLabel,
}: ToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-5 py-3 text-sm font-semibold transition-colors",
        pressed
          ? "border-accent bg-accent/15 text-accent"
          : "border-border hover:bg-surface-2",
      )}
    >
      {pressed ? onLabel : offLabel}
    </button>
  );
}
