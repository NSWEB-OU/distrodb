import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, GitCompareIcon } from "@hugeicons/core-free-icons";
import { FEATURED_COMPARISONS } from "@/lib/comparisons";

const TOP_N = 5;

export function PopularComparisons() {
  return (
    <section className="border-border flex flex-col gap-3 border p-4">
      <h2 className="flex items-center gap-1.5 text-sm font-medium">
        <HugeiconsIcon icon={GitCompareIcon} size="0.875rem" className="text-muted-foreground" />
        Popular comparisons
      </h2>
      <ul className="flex flex-col">
        {FEATURED_COMPARISONS.slice(0, TOP_N).map((comparison) => (
          <li key={comparison.href}>
            <Link
              href={comparison.href}
              className="text-muted-foreground hover:text-foreground group flex items-center justify-between py-1 text-xs transition-colors"
            >
              {comparison.title}
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size="0.875rem"
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
