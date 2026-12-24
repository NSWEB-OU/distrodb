import type { ReactNode } from "react";
import type { DistroDetail } from "./types/types";
import { GlossaryBadge } from "./glossary-badge";
import { GlossaryTerms } from "./glossary-terms";
import { VerificationBadge } from "./verification-badge";
import { formatReleaseDay, formatReleaseModel, formatVersion } from "@/lib/catalog";
import { DIFFICULTY_LABELS } from "@/lib/difficulty";
import { FAMILY_STYLES, getBaseFamily, getDistroFamily } from "@/lib/families";
import { cn } from "@/lib/utils";

type DistroSpecsProps = {
  distro: DistroDetail;
  className?: string;
};

/** Key facts for the header of the distro page, a fuller version of the home page's DistroFetch. */
export function DistroSpecs({ distro, className }: DistroSpecsProps) {
  const { text: color } = FAMILY_STYLES[getDistroFamily(distro)];
  const baseFamily = getBaseFamily(distro.base);
  const facts: { label: string; value: ReactNode }[] = [
    { label: "Version", value: formatVersion(distro.latestVersion) ?? "—" },
    { label: "Released", value: formatReleaseDay(distro.releaseDate) ?? "—" },
    {
      label: "Release",
      value: (
        <span className="-my-0.5 flex">
          <GlossaryBadge
            label={formatReleaseModel(distro.releaseModel)}
            glossaryKey={distro.releaseModel}
          />
        </span>
      ),
    },
    {
      label: "Base",
      value: (
        <>
          {baseFamily !== "other" && (
            <span
              aria-hidden
              className={cn("mr-2 inline-block size-2", FAMILY_STYLES[baseFamily].marker)}
            />
          )}
          {distro.base || "Independent"}
        </>
      ),
    },
    { label: "Packages", value: <GlossaryTerms value={distro.packageManager} /> },
    { label: "Init", value: <GlossaryTerms value={distro.initSystem} /> },
    { label: "Level", value: DIFFICULTY_LABELS[distro.difficulty] ?? distro.difficulty },
  ];

  return (
    <section
      aria-labelledby="specs"
      className={cn("bg-background text-foreground p-4 text-xs", className)}
    >
      <div className="border-border flex items-center justify-between gap-4 border-b pb-3">
        <h2 id="specs" className={cn("text-sm font-bold", color)}>
          Specs
        </h2>
        <VerificationBadge verified={distro.verified} updatedAt={distro.updatedAt} />
      </div>
      <dl className="mt-3 flex flex-col gap-2.5 leading-5">
        {facts.map((fact) => (
          <div key={fact.label} className="flex gap-4">
            <dt className={cn("w-18 shrink-0", color)}>{fact.label}</dt>
            <dd className="min-w-0 flex-1 wrap-break-word">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
