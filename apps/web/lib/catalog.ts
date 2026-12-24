import type { DistroDetail, ReleaseModel } from "@/components/types/types";

export type CatalogView = "table" | "cards";
export type CatalogSort = "default" | "released" | "name";

export const SORT_OPTIONS: { value: CatalogSort; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "released", label: "Latest release" },
  { value: "name", label: "Name A–Z" },
];

/** Rows shown before "Show all", so the sections below the catalog stay reachable. */
export const CATALOG_PAGE_SIZE = 24;

const RELEASE_MODEL_LABELS: Record<ReleaseModel, string> = {
  fixed: "Fixed",
  rolling: "Rolling",
  "semi-rolling": "Semi-rolling",
};

export function parseView(value: string | undefined): CatalogView {
  return value === "cards" ? "cards" : "table";
}

export function parseSort(value: string | undefined): CatalogSort {
  return SORT_OPTIONS.find((option) => option.value === value)?.value ?? "default";
}

function releaseTime(distro: DistroDetail): number {
  const time = distro.releaseDate ? Date.parse(distro.releaseDate) : NaN;
  return Number.isNaN(time) ? -Infinity : time;
}

/**
 * "default" keeps the CMS order, but while searching it lifts name matches above
 * distros that only mention the query in their description or other fields.
 */
export function sortDistros(
  distros: DistroDetail[],
  sort: CatalogSort,
  query: string
): DistroDetail[] {
  if (sort === "name") {
    return distros.toSorted((a, b) => a.name.localeCompare(b.name, "en"));
  }
  if (sort === "released") {
    return distros.toSorted((a, b) => {
      const [timeA, timeB] = [releaseTime(a), releaseTime(b)];
      return timeA === timeB ? 0 : timeB - timeA;
    });
  }

  const q = query.trim().toLowerCase();
  if (!q) return distros;
  const inName = (d: DistroDetail) => Number(d.name.toLowerCase().includes(q));
  return distros.toSorted((a, b) => inName(b) - inName(a));
}

const FEATURED_POOL_SIZE = 12;

/** Rotates daily (UTC) through the first distros in the CMS, which are the best known ones. */
export function getDistroOfTheDay(distros: DistroDetail[]): DistroDetail | undefined {
  const pool = distros.slice(0, FEATURED_POOL_SIZE);
  return pool[Math.floor(Date.now() / 86_400_000) % pool.length];
}

// Package formats and universal formats: shown only when no manager is listed.
const PACKAGE_FORMATS = new Set(["deb", "rpm", "pkg", "txz", "tar.xz", "pet", "src", "nixpkg"]);
const UNIVERSAL_FORMATS = new Set(["flatpak", "snap", "appimage", "packagekit"]);

/** Reduces values like "rpm (zypper)" or "apt / deb, flatpak" to the main manager. */
export function formatPackageManager(value: string): string | null {
  const tokens = value
    .toLowerCase()
    .split(/[/,()]/)
    .map((token) => token.trim())
    .filter(Boolean);
  const native = tokens.filter((token) => !UNIVERSAL_FORMATS.has(token));
  return native.find((token) => !PACKAGE_FORMATS.has(token)) ?? native[0] ?? tokens[0] ?? null;
}

export function formatReleaseModel(model: ReleaseModel): string {
  return RELEASE_MODEL_LABELS[model] ?? model;
}

/** The CMS uses both an empty string and "-" for "no version". */
export function formatVersion(version: string | null | undefined): string | null {
  const trimmed = version?.trim();
  return trimmed && trimmed !== "-" ? trimmed : null;
}

export function formatReleaseDate(date: string | null): string | null {
  if (!date || Number.isNaN(Date.parse(date))) return null;
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function formatReleaseDay(date: string | null): string | null {
  if (!date || Number.isNaN(Date.parse(date))) return null;
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Most long descriptions open with the short one, which the distro page already shows above. */
export function withoutLead(longDescription: string, description: string): string {
  const [text, lead] = [longDescription.trim(), description.trim()];
  return text.startsWith(lead) ? text.slice(lead.length).trim() : text;
}

/** The CMS lists desktops alphabetically, so the first one isn't the default: don't single it out. */
export function formatDesktops(desktops: string[]): string | null {
  if (desktops.length === 0) return null;
  return desktops.length <= 2 ? desktops.join(", ") : `${desktops.length} options`;
}

/** Drops the branch notes: "Debian (Stable), Ubuntu (LTS)" becomes "Debian, Ubuntu". */
export function formatBase(base: string | null): string {
  if (!base) return "Independent";
  const names = base.replace(/\s*\([^)]*\)/g, "").split(/,\s*/);
  return [...new Set(names)].join(", ");
}

/** Everything the home page catalog reads from the URL. */
export type CatalogState = {
  query: string;
  tags: string[];
  sort: CatalogSort;
  view: CatalogView;
  showAll: boolean;
};

/**
 * Link to the catalog with `patch` applied. Changing what is listed (query,
 * filters or sort) collapses "Show all" again unless the patch sets it.
 */
export function catalogHref(state: CatalogState, patch: Partial<CatalogState>): string {
  const relisted = "query" in patch || "tags" in patch || "sort" in patch;
  const next = { ...state, ...(relisted ? { showAll: false } : {}), ...patch };

  const params = new URLSearchParams();
  if (next.query) params.set("q", next.query);
  next.tags.forEach((tag) => params.append("tag", tag));
  if (next.sort !== "default") params.set("sort", next.sort);
  if (next.view !== "table") params.set("view", next.view);
  if (next.showAll) params.set("show", "all");

  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}
