import Link from "next/link";
import type { DistroDetail } from "./types/types";
import {
  formatBase,
  formatDesktops,
  formatPackageManager,
  formatReleaseModel,
  formatVersion,
} from "@/lib/catalog";
import { FAMILY_STYLES, getDistroFamily } from "@/lib/families";
import { cn } from "@/lib/utils";

const TUX = String.raw`
    .--.
   |o_o |
   |:_/ |
  //   \ \
 (|     | )
/'\_   _/'\
\___)=(___/`.slice(1);

type DistroFetchProps = {
  distro: DistroDetail;
  className?: string;
};

/** Distro of the day, laid out like the output of neofetch. */
export function DistroFetch({ distro, className }: DistroFetchProps) {
  const { text: color, tile } = FAMILY_STYLES[getDistroFamily(distro)];
  const facts = [
    { label: "Base", value: formatBase(distro.base) },
    { label: "Desktop", value: formatDesktops(distro.desktopEnvironments) },
    { label: "Packages", value: formatPackageManager(distro.packageManager) },
    { label: "Release", value: formatReleaseModel(distro.releaseModel) },
    { label: "Version", value: formatVersion(distro.latestVersion) },
    { label: "Init", value: distro.initSystem || null },
  ].filter((fact) => fact.value);

  return (
    <Link
      href={`/distros/${distro.slug}`}
      className={cn(
        "bg-background text-foreground outline-background group text-xs outline-offset-2 focus-visible:outline-2",
        className
      )}
    >
      <span className={cn("block px-4 py-2 font-semibold", tile)}>Distro of the day</span>
      <span className="flex items-center gap-6 p-4">
        <span
          aria-hidden
          className={cn("shrink-0 text-sm leading-[1.15] font-bold whitespace-pre", color)}
        >
          {TUX}
        </span>
        <span className="min-w-0 flex-1 leading-relaxed">
          <span
            className={cn(
              "border-border mb-1 block truncate border-b pb-1 text-sm font-bold group-hover:underline",
              color
            )}
          >
            {distro.name}
          </span>
          {facts.map((fact) => (
            <span key={fact.label} className="block truncate">
              <span className={color}>{fact.label}</span>: {fact.value}
            </span>
          ))}
          <span aria-hidden className="mt-2 flex">
            {Object.entries(FAMILY_STYLES).map(([family, { marker }]) => (
              <span key={family} className={cn("h-3 w-6", marker)} />
            ))}
          </span>
        </span>
      </span>
    </Link>
  );
}
