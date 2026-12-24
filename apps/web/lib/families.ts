import type { DistroDetail } from "@/components/types/types";

export type DistroFamily = "debian" | "ubuntu" | "arch" | "fedora" | "independent" | "other";

export const FAMILY_STYLES: Record<DistroFamily, { text: string; marker: string; tile: string }> = {
  debian: {
    text: "text-family-debian",
    marker: "bg-family-debian",
    tile: "bg-family-debian text-background",
  },
  ubuntu: {
    text: "text-family-ubuntu",
    marker: "bg-family-ubuntu",
    tile: "bg-family-ubuntu text-background",
  },
  arch: {
    text: "text-family-arch",
    marker: "bg-family-arch",
    tile: "bg-family-arch text-background",
  },
  fedora: {
    text: "text-family-fedora",
    marker: "bg-family-fedora",
    tile: "bg-family-fedora text-background",
  },
  independent: {
    text: "text-family-independent",
    marker: "bg-family-independent",
    tile: "bg-family-independent text-background",
  },
  other: {
    text: "text-family-other",
    marker: "bg-family-other",
    tile: "bg-family-other text-background",
  },
};

export const FAMILY_LABELS: Record<DistroFamily, string> = {
  debian: "Debian",
  ubuntu: "Ubuntu",
  arch: "Arch",
  fedora: "Fedora",
  independent: "Independent",
  other: "Other bases",
};

// Most specific first: Ubuntu derivatives usually list Debian as a base too.
const FAMILY_PATTERNS: [DistroFamily, RegExp][] = [
  ["ubuntu", /\bubuntu\b/i],
  ["debian", /\b(debian|devuan)\b/i],
  ["arch", /\barch\b/i],
  ["fedora", /\b(fedora|red hat|rhel)\b/i],
];

/** Built from scratch rather than on another distro. */
export function isIndependent(base: DistroDetail["base"]): boolean {
  return !base || /independent/i.test(base);
}

/** The name counts too, so that Debian or Arch Linux itself belongs to its own family. */
export function getDistroFamily(distro: Pick<DistroDetail, "name" | "base">): DistroFamily {
  const source = `${distro.name} ${distro.base ?? ""}`;
  const match = FAMILY_PATTERNS.find(([, pattern]) => pattern.test(source));
  return match?.[0] ?? (isIndependent(distro.base) ? "independent" : "other");
}

/** Family of what the distro is built on: independent for Debian itself, debian for Ubuntu. */
export function getBaseFamily(base: DistroDetail["base"]): DistroFamily {
  return getDistroFamily({ name: "", base });
}

/** Home page filter and wording for the rest of the family. */
export const FAMILY_LISTS: Record<DistroFamily, { title: string; tag?: string }> = {
  debian: { title: "More Debian family distros", tag: "debian-based" },
  ubuntu: { title: "More Ubuntu family distros", tag: "ubuntu-based" },
  arch: { title: "More Arch family distros", tag: "arch-based" },
  fedora: { title: "More Fedora family distros", tag: "fedora-based" },
  independent: { title: "More independent distros", tag: "independent" },
  other: { title: "More distros" },
};

/** Other distros of the same family, in the CMS order. */
export function getRelatives(
  distro: DistroDetail,
  distros: DistroDetail[],
  limit: number
): DistroDetail[] {
  const family = getDistroFamily(distro);
  return distros
    .filter((other) => other.slug !== distro.slug && getDistroFamily(other) === family)
    .slice(0, limit);
}
