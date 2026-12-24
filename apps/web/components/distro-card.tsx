import Link from "next/link";
import type { DistroDetail } from "./types/types";
import { CompareCheckbox } from "./compare-checkbox";
import { DistroLogo } from "./distro-logo";
import { VerificationBadge } from "./verification-badge";
import { FAMILY_STYLES, getDistroFamily } from "@/lib/families";
import {
  formatBase,
  formatDesktops,
  formatPackageManager,
  formatReleaseModel,
  formatVersion,
} from "@/lib/catalog";

export function DistroCard({ distro }: { distro: DistroDetail }) {
  const family = getDistroFamily(distro);
  const facts = [
    { label: "Base", value: formatBase(distro.base) },
    { label: "Desktop", value: formatDesktops(distro.desktopEnvironments) },
    { label: "Packages", value: formatPackageManager(distro.packageManager) },
    { label: "Release", value: formatReleaseModel(distro.releaseModel) },
    { label: "Version", value: formatVersion(distro.latestVersion) },
  ];

  return (
    <li className="border-border bg-card hover:border-primary/40 has-checked:border-primary relative flex flex-col border p-4 transition-colors">
      <span
        aria-hidden
        className={`absolute inset-x-0 top-0 h-1 ${FAMILY_STYLES[family].marker}`}
      />
      <div className="flex items-center gap-3">
        <DistroLogo
          name={distro.name}
          img={distro.img}
          fit={distro.imgFit}
          family={family}
          className="size-12 text-xl"
        />
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          {/* The link covers the card; the badge and checkbox sit above it. */}
          <Link
            href={`/distros/${distro.slug}`}
            className="text-foreground focus-visible:after:ring-ring/50 truncate text-sm font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-1"
          >
            {distro.name}
          </Link>
          {distro.verified && (
            <span className="relative flex">
              <VerificationBadge verified updatedAt={distro.updatedAt} variant="inline" />
            </span>
          )}
        </div>
        <div className="relative -mr-2">
          <CompareCheckbox slug={distro.slug} name={distro.name} img={distro.img} />
        </div>
      </div>
      <p className="text-muted-foreground mt-3 line-clamp-2 flex-1 text-xs leading-relaxed">
        {distro.description}
      </p>
      <dl className="mt-4 flex flex-col gap-1 text-xs">
        {facts.map((fact) => (
          <div key={fact.label} className="flex gap-3">
            <dt className="text-muted-foreground w-20 shrink-0">{fact.label}</dt>
            <dd className="truncate" title={fact.value ?? undefined}>
              {fact.value ?? "—"}
            </dd>
          </div>
        ))}
      </dl>
    </li>
  );
}
