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

/**
 * Whether `a` supersedes `b`. A higher number does; a lower major number does
 * too if it was released later, since projects restart their numbering
 * (openSUSE Leap 42.3 -> 15.0). Within one major a lower number never does:
 * that is a patch for an older branch.
 */
export function isNewerRelease(a: Release, b: Release): boolean {
  const diff = compareVersions(a.version, b.version)
  if (diff >= 0) return diff > 0

  const majorA = parseVersion(a.version)?.[0]
  const majorB = parseVersion(b.version)?.[0]
  if (majorA === undefined || majorB === undefined || majorA >= majorB) return false
  return Boolean(a.releaseDate && b.releaseDate && a.releaseDate > b.releaseDate)
}
