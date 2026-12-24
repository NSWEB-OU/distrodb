"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SORT_OPTIONS, catalogHref, type CatalogState } from "@/lib/catalog";

export function CatalogSort({ state }: { state: CatalogState }) {
  const router = useRouter();

  return (
    <Select
      items={SORT_OPTIONS}
      value={state.sort}
      onValueChange={(sort) => {
        if (sort) router.push(catalogHref(state, { sort }), { scroll: false });
      }}
    >
      <SelectTrigger aria-label="Sort distros" className="text-xs">
        <span className="text-muted-foreground hidden sm:inline">Sort:</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end" alignItemWithTrigger={false}>
        {SORT_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
