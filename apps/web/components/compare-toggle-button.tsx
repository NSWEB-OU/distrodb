"use client";

import { GitCompareIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useCompare, type CompareEntry } from "./compare-provider";

/** Full-size counterpart of CompareCheckbox. The caller styles it, including `aria-pressed`. */
export function CompareToggleButton({
  slug,
  name,
  img,
  className,
}: CompareEntry & { className?: string }) {
  const { toggle, isSelected, canAdd } = useCompare();
  const active = isSelected(slug);
  const disabled = !active && !canAdd;

  return (
    <button
      type="button"
      className={className}
      disabled={disabled}
      aria-pressed={active}
      aria-label={`Compare ${name}`}
      title={disabled ? "You can compare two distros at a time" : undefined}
      onClick={() => toggle({ slug, name, img })}
    >
      <HugeiconsIcon icon={GitCompareIcon} />
      {active ? "Comparing" : "Compare"}
    </button>
  );
}
