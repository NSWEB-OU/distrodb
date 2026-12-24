import Link from "next/link";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { catalogHref, type CatalogState } from "@/lib/catalog";
import { FILTERS_BY_ID } from "@/lib/filters";

/** Chips that each undo one part of the current selection. */
export function ActiveFilters({ state }: { state: CatalogState }) {
  const chips = [
    ...(state.query
      ? [{ key: "q", label: `“${state.query}”`, href: catalogHref(state, { query: "" }) }]
      : []),
    ...state.tags.map((id) => ({
      key: id,
      label: FILTERS_BY_ID.get(id)?.label ?? id,
      href: catalogHref(state, { tags: state.tags.filter((tag) => tag !== id) }),
    })),
  ];

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 pb-3 text-xs">
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          scroll={false}
          prefetch={false}
          aria-label={`Remove filter ${chip.label}`}
          className="border-border bg-muted hover:border-primary/40 inline-flex max-w-full items-center gap-1.5 border px-2 py-1 transition-colors"
        >
          <span className="truncate">{chip.label}</span>
          <HugeiconsIcon
            icon={Cancel01Icon}
            size="0.75rem"
            className="text-muted-foreground shrink-0"
          />
        </Link>
      ))}
      <Link
        href={catalogHref(state, { query: "", tags: [] })}
        scroll={false}
        prefetch={false}
        className="text-muted-foreground hover:text-foreground px-1 py-1 underline underline-offset-2 transition-colors"
      >
        Clear all
      </Link>
    </div>
  );
}
