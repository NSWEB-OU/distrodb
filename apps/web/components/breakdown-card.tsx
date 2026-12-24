import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BreakdownCardProps = {
  id: string;
  title: string;
  note?: ReactNode;
  /** Parts of the whole. `marker` is a background color class. */
  rows: { label: string; value: number; display: string; marker: string }[];
};

/** Stacked bar with a legend, for the header band. */
export function BreakdownCard({ id, title, note, rows }: BreakdownCardProps) {
  const total = rows.reduce((sum, row) => sum + row.value, 0);

  return (
    <section aria-labelledby={id} className="bg-background text-foreground p-4 text-xs">
      <div className="border-border flex items-baseline justify-between gap-4 border-b pb-3">
        <h2 id={id} className="text-primary text-sm font-bold">
          {title}
        </h2>
        {note && <span className="text-muted-foreground shrink-0">{note}</span>}
      </div>
      <div aria-hidden className="mt-4 flex h-3">
        {rows.map((row) => (
          <span
            key={row.label}
            className={row.marker}
            style={{ width: `${(row.value / total) * 100}%` }}
          />
        ))}
      </div>
      <dl className="mt-4 flex flex-col gap-2 leading-5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-2">
            <dt className="flex flex-1 items-center gap-2">
              <span aria-hidden className={cn("size-2", row.marker)} />
              {row.label}
            </dt>
            <dd className="tabular-nums">{row.display}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
