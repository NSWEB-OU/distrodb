import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";

type LinkListProps = {
  links: { label: string; href: string; hint?: string }[];
};

/** External links for a side column. */
export function LinkList({ links }: LinkListProps) {
  return (
    <ul className="-mt-2 flex flex-col text-xs">
      {links.map(({ label, href, hint }) => {
        const web = href.startsWith("http");
        return (
          <li key={label}>
            <a
              href={href}
              {...(web && { target: "_blank", rel: "noopener noreferrer" })}
              className="group focus-visible:ring-ring/50 flex items-center justify-between gap-4 py-2 outline-none focus-visible:ring-1"
            >
              <span className="min-w-0">
                <span className="group-hover:text-primary block transition-colors">{label}</span>
                {hint && <span className="text-muted-foreground mt-0.5 block">{hint}</span>}
              </span>
              {web && (
                <HugeiconsIcon icon={ArrowUpRight01Icon} size="0.875rem" className="shrink-0" />
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
