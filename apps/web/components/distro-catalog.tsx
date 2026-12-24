import Link from "next/link";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { GridViewIcon, TableIcon } from "@hugeicons/core-free-icons";
import type { DistroDetail } from "./types/types";
import { ActiveFilters } from "./active-filters";
import { CatalogFilters } from "./catalog-filters";
import { CatalogSort } from "./catalog-sort";
import { DistroCard } from "./distro-card";
import { DistroTable } from "./distro-table";
import { MobileFiltersSheet } from "./mobile-filters-sheet";
import { buttonVariants } from "./ui/button-variants";
import {
  CATALOG_PAGE_SIZE,
  catalogHref,
  sortDistros,
  type CatalogState,
  type CatalogView,
} from "@/lib/catalog";
import { applyFilters, getFilterCounts } from "@/lib/filters";
import { cn } from "@/lib/utils";

const VIEWS: { value: CatalogView; label: string; icon: IconSvgElement }[] = [
  { value: "table", label: "Table", icon: TableIcon },
  { value: "cards", label: "Cards", icon: GridViewIcon },
];

type DistroCatalogProps = {
  distros: DistroDetail[];
  state: CatalogState;
};

export function DistroCatalog({ distros, state }: DistroCatalogProps) {
  const counts = getFilterCounts(distros, state.tags, state.query);
  const found = sortDistros(
    applyFilters(distros, state.tags, state.query),
    state.sort,
    state.query
  );
  const visible = state.showAll ? found : found.slice(0, CATALOG_PAGE_SIZE);

  return (
    <section
      id="distro-grid"
      aria-label="Distro catalog"
      className="grid scroll-mt-4 gap-8 lg:grid-cols-[13rem_minmax(0,1fr)]"
    >
      <aside
        aria-label="Filters"
        className="sticky top-4 hidden max-h-[calc(100vh-2rem)] self-start overflow-y-auto lg:block"
      >
        <CatalogFilters state={state} counts={counts} />
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 pb-3">
          <p
            aria-live="polite"
            className="text-muted-foreground w-full text-xs sm:mr-auto sm:w-auto"
          >
            <span className="text-foreground">{found.length}</span>
            {found.length === distros.length ? " distros" : ` of ${distros.length}`}
          </p>
          <MobileFiltersSheet
            state={state}
            counts={counts}
            total={found.length}
            className="lg:hidden"
          />
          <CatalogSort state={state} />
          <div role="group" aria-label="View" className="ml-auto flex sm:ml-0">
            {VIEWS.map((view) => {
              const current = view.value === state.view;
              return (
                <Link
                  key={view.value}
                  href={catalogHref(state, { view: view.value })}
                  scroll={false}
                  aria-label={view.label}
                  aria-current={current ? "true" : undefined}
                  title={view.label}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "icon" }),
                    "-ml-px first:ml-0",
                    current ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  <HugeiconsIcon icon={view.icon} />
                </Link>
              );
            })}
          </div>
        </div>

        <ActiveFilters state={state} />

        {found.length === 0 ? (
          <NothingFound />
        ) : state.view === "cards" ? (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((distro) => (
              <DistroCard key={distro.id} distro={distro} />
            ))}
          </ul>
        ) : (
          <DistroTable distros={visible} />
        )}

        {visible.length < found.length && (
          <Link
            href={catalogHref(state, { showAll: true })}
            scroll={false}
            replace
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-4 w-full")}
          >
            Show all {found.length} distros
          </Link>
        )}
      </div>
    </section>
  );
}

function NothingFound() {
  return (
    <p className="border-border text-muted-foreground border px-4 py-12 text-center text-sm">
      No distributions match your filters. Can&apos;t find one you&apos;re looking for?{" "}
      <a
        href="https://github.com/NSWEB-OU/distrodb/issues/new?template=new-distro.yml"
        target="_blank"
        rel="noopener noreferrer"
        className="text-foreground underline underline-offset-2"
      >
        Suggest it
      </a>
      .
    </p>
  );
}
