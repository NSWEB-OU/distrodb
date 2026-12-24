import type { DistroDetail } from "@/components/types/types";
import { isIndependent } from "@/lib/families";

export type FilterId = string;

export type FilterDefinition = {
  id: FilterId;
  label: string;
  match: (distro: DistroDetail) => boolean;
};

export type FilterGroup = {
  groupname: string;
  label: string;
  filters: FilterDefinition[];
};

export const FILTER_GROUPS: FilterGroup[] = [
  {
    groupname: "use-case",
    label: "Use case",
    filters: [
      {
        id: "beginner",
        label: "For beginners",
        match: (d) => d.difficulty === "beginner",
      },
      {
        id: "for-gamers",
        label: "For gamers",
        match: (d) => d.tags.includes("gaming"),
      },
      {
        id: "for-developers",
        label: "For developers",
        match: (d) => d.tags.includes("developer"),
      },
      {
        id: "for-servers",
        label: "For servers",
        match: (d) => d.tags.includes("server"),
      },
      {
        id: "for-privacy",
        label: "For privacy",
        match: (d) => d.tags.includes("privacy"),
      },
    ],
  },
  {
    groupname: "base",
    label: "Base",
    filters: [
      {
        id: "arch-based",
        label: "Arch-based",
        match: (d) => d.base?.toLowerCase().includes("arch") ?? false,
      },
      {
        id: "debian-based",
        label: "Debian-based",
        match: (d) => d.base?.toLowerCase().includes("debian") ?? false,
      },
      {
        id: "ubuntu-based",
        label: "Ubuntu-based",
        match: (d) => d.base?.toLowerCase().includes("ubuntu") ?? false,
      },
      {
        id: "fedora-based",
        label: "Fedora-based",
        match: (d) =>
          (d.base?.toLowerCase().includes("fedora") || d.base?.toLowerCase().includes("rhel")) ??
          false,
      },
      {
        id: "independent",
        label: "Independent",
        match: (d) => isIndependent(d.base),
      },
    ],
  },
  {
    groupname: "desktop-environment",
    label: "Desktop",
    filters: [
      {
        id: "kde-plasma",
        label: "KDE Plasma",
        match: (d) => d.desktopEnvironments.some((de) => de.toLowerCase().includes("kde")),
      },
      {
        id: "gnome",
        label: "GNOME",
        match: (d) => d.desktopEnvironments.some((de) => de.toLowerCase() === "gnome"),
      },
      {
        id: "xfce",
        label: "Xfce",
        match: (d) => d.desktopEnvironments.some((de) => de.toLowerCase().includes("xfce")),
      },
      {
        id: "hyprland",
        label: "Hyprland",
        match: (d) => d.desktopEnvironments.some((de) => de.toLowerCase().includes("hyprland")),
      },
      {
        id: "cinnamon",
        label: "Cinnamon",
        match: (d) => d.desktopEnvironments.some((de) => de.toLowerCase().includes("cinnamon")),
      },
    ],
  },
  {
    groupname: "release-model",
    label: "Release model",
    filters: [
      {
        id: "rolling-release",
        label: "Rolling release",
        match: (d) => d.releaseModel === "rolling",
      },
      {
        id: "fixed-release",
        label: "Fixed release",
        match: (d) => d.releaseModel === "fixed",
      },
      {
        id: "semi-rolling",
        label: "Semi-rolling",
        match: (d) => d.releaseModel === "semi-rolling",
      },
    ],
  },
];

export const FILTERS_BY_ID = new Map<FilterId, FilterDefinition>(
  FILTER_GROUPS.flatMap((g) => g.filters).map((f) => [f.id, f])
);

/** Drops unknown and repeated ids, so stale links never produce an empty catalog. */
export function parseFilterIds(tags: string[]): FilterId[] {
  return [...new Set(tags)].filter((id) => FILTERS_BY_ID.has(id));
}

function matchesQuery(distro: DistroDetail, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [
    distro.name,
    distro.description,
    distro.base ?? "",
    distro.packageManager,
    ...distro.tags,
    ...distro.desktopEnvironments,
  ].some((value) => value.toLowerCase().includes(q));
}

function matchesGroup(distro: DistroDetail, group: FilterGroup, active: Set<FilterId>): boolean {
  const selected = group.filters.filter((f) => active.has(f.id));
  return selected.length === 0 || selected.some((f) => f.match(distro));
}

/** Filters within a group widen the result (OR); separate groups narrow it (AND). */
export function applyFilters(
  distros: DistroDetail[],
  activeIds: FilterId[],
  query: string
): DistroDetail[] {
  const active = new Set(activeIds);
  return distros.filter(
    (d) => matchesQuery(d, query) && FILTER_GROUPS.every((g) => matchesGroup(d, g, active))
  );
}

/**
 * How many distros each filter would match given the query and the selection in
 * the other groups. The filter's own group is ignored, since options in it add up.
 */
export function getFilterCounts(
  distros: DistroDetail[],
  activeIds: FilterId[],
  query: string
): Record<FilterId, number> {
  const active = new Set(activeIds);
  const found = distros.filter((d) => matchesQuery(d, query));
  const counts: Record<FilterId, number> = {};

  for (const group of FILTER_GROUPS) {
    const others = FILTER_GROUPS.filter((g) => g !== group);
    const candidates = found.filter((d) => others.every((g) => matchesGroup(d, g, active)));
    for (const filter of group.filters) {
      counts[filter.id] = candidates.filter((d) => filter.match(d)).length;
    }
  }

  return counts;
}
