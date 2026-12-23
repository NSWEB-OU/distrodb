import type { ReleaseCycle } from './types'

/** First dotted number in a version label: `13.5 "Trixie"` -> [13, 5]. */
function parseVersion(version: string): number[] | null {
  const match = version.match(/\d+(?:\.\d+)*/)
  return match ? match[0].split('.').map(Number) : null
}

/** Negative if a < b, positive if a > b. Missing parts count as 0, so "6" equals "6.0.0". */
export function compareVersions(a: string, b: string): number {
  const left = parseVersion(a) ?? []
  const right = parseVersion(b) ?? []

  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

export type Release = {
  version: string
  /** YYYY-MM-DD */
  releaseDate?: string | null
}

/** The most specific cycle a version belongs to: 12.13 -> "12", 26.04.1 -> "26.04". */
function findCycle(version: string, cycles: ReleaseCycle[]): ReleaseCycle | undefined {
  const parts = parseVersion(version)
  if (!parts) return undefined
  return cycles
    .map((cycle) => ({ cycle, prefix: parseVersion(cycle.name) ?? [] }))
    .filter(({ prefix }) => prefix.length > 0 && prefix.every((part, i) => part === parts[i]))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0]?.cycle
}

/**
 * Whether `a` supersedes `b`. Different cycles are ordered by when each cycle
 * came out: numbers can restart (openSUSE Leap 42.3 -> 15.0), and the date of a
 * point release says nothing, as older cycles keep getting them (Debian 12.13
 * is later than 13.0). Everything else is ordered by number.
 */
export function isNewerRelease(a: Release, b: Release, cycles: ReleaseCycle[] = []): boolean {
  const cycleA = findCycle(a.version, cycles)
  const cycleB = findCycle(b.version, cycles)

  let dateA = cycleA?.releaseDate
  let dateB = cycleB?.releaseDate
  // The source no longer lists one of them, e.g. it withdrew a release: its own
  // date is the best guess left, needed only if the numbering may have restarted.
  const sameMajor = parseVersion(a.version)?.[0] === parseVersion(b.version)?.[0]
  if (!sameMajor && Boolean(cycleA) !== Boolean(cycleB)) {
    dateA ??= a.releaseDate ?? undefined
    dateB ??= b.releaseDate ?? undefined
  }

  if (cycleA !== cycleB && dateA && dateB && dateA !== dateB) return dateA > dateB
  return compareVersions(a.version, b.version) > 0
}
