import Link from "next/link";
import type { DistroDetail } from "./types/types";
import { CompareCheckbox } from "./compare-checkbox";
import { DistroLogo } from "./distro-logo";
import { VerificationBadge } from "./verification-badge";
import { FAMILY_STYLES, getBaseFamily, getDistroFamily } from "@/lib/families";
import {
  formatBase,
  formatDesktops,
  formatPackageManager,
  formatReleaseDate,
  formatReleaseModel,
  formatVersion,
} from "@/lib/catalog";

const HEAD = "py-2 pr-4 text-left font-normal";
const CELL = "hidden truncate py-2 pr-4 md:table-cell";

/** Below `md` the data columns collapse into one line under the name. */
export function DistroTable({ distros }: { distros: DistroDetail[] }) {
  return (
    <table className="w-full table-fixed text-xs">
      <caption className="sr-only">Linux distributions</caption>
      <thead className="text-muted-foreground border-border border-b">
        <tr>
          <th scope="col" className={HEAD}>
            Distro
          </th>
          <th scope="col" className={`${HEAD} hidden w-36 md:table-cell`}>
            Base
          </th>
          <th scope="col" className={`${HEAD} hidden w-36 xl:table-cell`}>
            Desktop
          </th>
          <th scope="col" className={`${HEAD} hidden w-20 md:table-cell`}>
            Packages
          </th>
          <th scope="col" className={`${HEAD} hidden w-26 md:table-cell`}>
            Release
          </th>
          <th scope="col" className={`${HEAD} hidden w-28 md:table-cell`}>
            Version
          </th>
          <th scope="col" className="w-16 py-2 text-center font-normal">
            Compare
          </th>
        </tr>
      </thead>
      <tbody>
        {distros.map((distro) => {
          const family = getDistroFamily(distro);
          // The marker matches the sidebar's Base filter, so it reflects the base alone.
          const baseFamily = getBaseFamily(distro.base);
          const base = formatBase(distro.base);
          const desktops = formatDesktops(distro.desktopEnvironments);
          const packages = formatPackageManager(distro.packageManager);
          const release = formatReleaseModel(distro.releaseModel);
          const version = formatVersion(distro.latestVersion);
          const released = formatReleaseDate(distro.releaseDate);

          return (
            <tr
              key={distro.id}
              className="border-border hover:bg-muted/50 has-checked:bg-primary/10 text-foreground/75 border-b transition-colors"
            >
              <th scope="row" className="p-0 text-left font-normal">
                <Link
                  href={`/distros/${distro.slug}`}
                  className="group focus-visible:ring-ring/50 flex items-center gap-3 py-2.5 pr-4 outline-none focus-visible:ring-1"
                >
                  <DistroLogo
                    name={distro.name}
                    img={distro.img}
                    fit={distro.imgFit}
                    family={family}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="text-foreground group-hover:text-primary truncate text-sm font-medium transition-colors">
                        {distro.name}
                      </span>
                      {distro.verified && (
                        <VerificationBadge verified updatedAt={distro.updatedAt} variant="inline" />
                      )}
                    </span>
                    <span className="text-muted-foreground hidden truncate xl:block">
                      {distro.description}
                    </span>
                    <span className="block truncate md:hidden">
                      {[base, packages, release].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </Link>
              </th>
              <td className={CELL} title={distro.base ?? undefined}>
                <span
                  aria-hidden
                  className={`mr-2 inline-block size-2 ${baseFamily === "other" ? "" : FAMILY_STYLES[baseFamily].marker}`}
                />
                {base}
              </td>
              <td
                className="hidden truncate py-2 pr-4 xl:table-cell"
                title={distro.desktopEnvironments.join(", ")}
              >
                {desktops ?? "—"}
              </td>
              <td className={CELL} title={distro.packageManager}>
                {packages ?? "—"}
              </td>
              <td className={CELL}>{release}</td>
              <td className={CELL} title={version ?? undefined}>
                <span className="text-foreground block truncate">{version ?? "—"}</span>
                {released && (
                  <span className="text-muted-foreground block truncate">{released}</span>
                )}
              </td>
              <td className="p-0">
                <div className="flex justify-center">
                  <CompareCheckbox slug={distro.slug} name={distro.name} img={distro.img} />
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
