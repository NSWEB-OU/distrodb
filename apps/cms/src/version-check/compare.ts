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
