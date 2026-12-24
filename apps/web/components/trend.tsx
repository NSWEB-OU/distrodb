import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

type TrendProps = {
  /** Change in percentage points. */
  change: number;
  digits: number;
  className?: string;
};

export function Trend({ change, digits, className }: TrendProps) {
  if (change === 0) {
    return (
      <span className={cn("text-muted-foreground", className)}>
        <span aria-hidden>—</span>
        <span className="sr-only">no change</span>
      </span>
    );
  }

  const up = change > 0;

  return (
    <span
      className={cn(
        "inline-flex items-center justify-end gap-0.5 tabular-nums",
        up ? "text-emerald-500" : "text-red-500",
        className
      )}
    >
      <HugeiconsIcon icon={up ? ArrowUp01Icon : ArrowDown01Icon} size="0.75rem" />
      <span className="sr-only">{up ? "up" : "down"}</span>
      {Math.abs(change).toFixed(digits)}
    </span>
  );
}
