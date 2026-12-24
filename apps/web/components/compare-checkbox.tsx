"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { useCompare, type CompareEntry } from "./compare-provider";

/** Compact counterpart of CompareToggleButton for catalog rows and cards. */
export function CompareCheckbox({ slug, name, img }: CompareEntry) {
  const { toggle, isSelected, canAdd } = useCompare();
  const checked = isSelected(slug);
  const disabled = !checked && !canAdd;

  return (
    <label
      className="relative flex size-10 cursor-pointer items-center justify-center has-disabled:cursor-not-allowed has-disabled:opacity-40"
      title={disabled ? "You can compare two distros at a time" : undefined}
    >
      <input
        type="checkbox"
        className="peer border-muted-foreground/60 checked:border-primary checked:bg-primary focus-visible:ring-ring/50 size-3.5 cursor-[inherit] appearance-none border outline-none focus-visible:ring-2"
        checked={checked}
        disabled={disabled}
        aria-label={`Compare ${name}`}
        onChange={() => toggle({ slug, name, img })}
      />
      <HugeiconsIcon
        icon={Tick02Icon}
        size="0.75rem"
        strokeWidth={3}
        className="text-primary-foreground pointer-events-none absolute opacity-0 peer-checked:opacity-100"
      />
    </label>
  );
}
