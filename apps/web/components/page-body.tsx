import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Content below a page's header band. */
export function PageBody({ children }: { children: ReactNode }) {
  return (
    <div className="px-4 pt-10">
      <div className="mx-auto w-full max-w-7xl">{children}</div>
    </div>
  );
}

/** Main column with a side column as wide as the card in the header band. */
export function PageColumns({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_27rem]">
      <div className="flex min-w-0 flex-col gap-10">{children}</div>
      <div className="flex min-w-0 flex-col gap-10">{aside}</div>
    </div>
  );
}

export type PageIndexItem = {
  id: string;
  label: string;
  count?: number;
  /** Only shown from `lg` up, where the index has a column of its own. */
  children?: { id: string; label: string }[];
};

const INDEX_LINK =
  "hover:text-primary focus-visible:ring-ring/50 outline-none transition-colors focus-visible:ring-1";

/** Long page with a table of contents where the home page has its filters. */
export function PageWithIndex({
  items,
  children,
}: {
  items: PageIndexItem[];
  children: ReactNode;
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8">
      <nav
        aria-label="On this page"
        className="text-xs lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:self-start lg:overflow-y-auto"
      >
        <ul className="flex flex-wrap gap-x-5 gap-y-2 lg:flex-col lg:gap-y-0">
          {items.map((item) => (
            <li
              key={item.id}
              className={cn(item.children && "lg:border-border lg:border-b lg:py-3 lg:first:pt-0")}
            >
              <a
                href={`#${item.id}`}
                className={cn(
                  INDEX_LINK,
                  "flex justify-between gap-2 lg:py-1",
                  item.children && "font-medium"
                )}
              >
                {item.label}
                {item.count !== undefined && (
                  <span className="text-muted-foreground font-normal tabular-nums">
                    {item.count}
                  </span>
                )}
              </a>
              {item.children && (
                <ul className="mt-1 hidden lg:block">
                  {item.children.map((child) => (
                    <li key={child.id}>
                      <a
                        href={`#${child.id}`}
                        className={cn(INDEX_LINK, "text-foreground/75 block py-1")}
                      >
                        {child.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex min-w-0 flex-col gap-10">{children}</div>
    </div>
  );
}
