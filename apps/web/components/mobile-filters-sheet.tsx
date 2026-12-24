"use client";

import { FilterIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CatalogFilters } from "@/components/catalog-filters";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { CatalogState } from "@/lib/catalog";
import type { FilterId } from "@/lib/filters";

type MobileFiltersSheetProps = {
  state: CatalogState;
  counts: Record<FilterId, number>;
  total: number;
  className?: string;
};

export function MobileFiltersSheet({ state, counts, total, className }: MobileFiltersSheetProps) {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" className={className} />}>
        <HugeiconsIcon icon={FilterIcon} size="0.875rem" />
        Filters
        {state.tags.length > 0 && <span className="text-primary">{state.tags.length}</span>}
      </SheetTrigger>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4">
          <CatalogFilters state={state} counts={counts} />
        </div>
        <SheetFooter className="border-border border-t">
          <SheetClose render={<Button size="lg" />}>
            {total === 1 ? "Show 1 distro" : `Show ${total} distros`}
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
