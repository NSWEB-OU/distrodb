import type { ReactNode } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

export type Row = {
  icon: IconSvgElement;
  title: string;
  description: string;
  /** Next to the title. */
  note?: ReactNode;
  /** Under the description. */
  actions?: ReactNode;
};

/** Rows of a Section, styled like the catalog table. */
export function RowList({ rows }: { rows: Row[] }) {
  return (
    <ul className="-mt-4">
      {rows.map(({ icon, title, description, note, actions }) => (
        <li key={title} className="border-border flex gap-3 border-b py-4">
          <span className="bg-secondary flex size-9 shrink-0 items-center justify-center">
            <HugeiconsIcon icon={icon} size="1rem" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-sm font-medium">{title}</h3>
              {note && <span className="text-muted-foreground shrink-0 text-xs">{note}</span>}
            </div>
            <p className="text-foreground/80 mt-1 max-w-[85ch] text-xs leading-relaxed text-pretty">
              {description}
            </p>
            {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
          </div>
        </li>
      ))}
    </ul>
  );
}
