import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BulletListProps = {
  items: ReactNode[];
  /** Background color class of the bullets. */
  marker?: string;
  className?: string;
};

export function BulletList({ items, marker = "bg-primary", className }: BulletListProps) {
  return (
    <ul className={cn("flex max-w-[75ch] flex-col gap-3 text-sm leading-relaxed", className)}>
      {items.map((item, index) => (
        <li key={index} className="flex gap-3">
          <span aria-hidden className={cn("mt-[calc(0.5lh-0.25rem)] size-2 shrink-0", marker)} />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}
