import type { ReactNode } from "react";

type SectionProps = {
  /** Anchor of the heading. */
  id: string;
  title: ReactNode;
  children: ReactNode;
};

/** Titled block below a page's header band. */
export function Section({ id, title, children }: SectionProps) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="border-border scroll-mt-4 border-b pb-2 text-sm font-bold">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Number after a section title. */
export function Count({ value }: { value: number }) {
  return <span className="text-muted-foreground font-normal tabular-nums">{value}</span>;
}
