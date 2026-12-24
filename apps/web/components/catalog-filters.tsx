"use client";

import { startTransition, useOptimistic } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { catalogHref, type CatalogState } from "@/lib/catalog";
import { FAMILY_STYLES, type DistroFamily } from "@/lib/families";
import { FILTER_GROUPS, type FilterId } from "@/lib/filters";

const OPEN_BY_DEFAULT = ["use-case", "base", "desktop-environment"];

const FILTER_FAMILIES: Record<FilterId, DistroFamily | undefined> = {
  "arch-based": "arch",
  "debian-based": "debian",
  "ubuntu-based": "ubuntu",
  "fedora-based": "fedora",
  independent: "independent",
};

type CatalogFiltersProps = {
  state: CatalogState;
  counts: Record<FilterId, number>;
};

export function CatalogFilters({ state, counts }: CatalogFiltersProps) {
  const router = useRouter();
  // Tick the box right away; the list itself is filtered on the server.
  const [tags, setTags] = useOptimistic(state.tags);

  const toggle = (id: FilterId) => {
    const next = tags.includes(id) ? tags.filter((tag) => tag !== id) : [...tags, id];
    startTransition(() => {
      setTags(next);
      router.push(catalogHref(state, { tags: next }), { scroll: false });
    });
  };

  const openGroups = FILTER_GROUPS.filter(
    (group) =>
      OPEN_BY_DEFAULT.includes(group.groupname) ||
      group.filters.some((filter) => state.tags.includes(filter.id))
  ).map((group) => group.groupname);

  return (
    <Accordion multiple defaultValue={openGroups}>
      {FILTER_GROUPS.map((group) => (
        <AccordionItem key={group.groupname} value={group.groupname}>
          <AccordionTrigger className="text-foreground tracking-normal normal-case">
            {group.label}
          </AccordionTrigger>
          <AccordionPanel>
            <div role="group" aria-label={group.label} className="flex flex-col">
              {group.filters.map((filter) => {
                const checked = tags.includes(filter.id);
                const family = FILTER_FAMILIES[filter.id];
                const count = counts[filter.id] ?? 0;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    disabled={count === 0 && !checked}
                    onClick={() => toggle(filter.id)}
                    className="hover:bg-muted focus-visible:ring-ring/50 aria-checked:text-foreground text-foreground/80 group flex cursor-pointer items-center gap-2 px-1 py-1.5 text-left text-xs outline-none focus-visible:ring-1 disabled:pointer-events-none disabled:opacity-40"
                  >
                    <span className="border-muted-foreground/60 group-aria-checked:border-primary group-aria-checked:bg-primary text-primary-foreground flex size-3.5 shrink-0 items-center justify-center border">
                      {checked && (
                        <HugeiconsIcon icon={Tick02Icon} size="0.75rem" strokeWidth={3} />
                      )}
                    </span>
                    <span className="flex flex-1 items-center gap-2">
                      {filter.label}
                      {family && (
                        <span aria-hidden className={`size-2 ${FAMILY_STYLES[family].marker}`} />
                      )}
                    </span>
                    <span className="text-muted-foreground tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
