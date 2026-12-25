export type VersionProvider = 'endoflife' | 'archlinux' | 'cachyos' | 'github'
export type VersionTrack = 'latest' | 'lts'

export type VersionSource = {
  provider: VersionProvider
  /** endoflife.date product slug ("linuxmint") or GitHub "owner/repo". Unused for archlinux and cachyos. */
  product?: string | null
  /** endoflife.date only. */
  track?: VersionTrack | null
  /**
   * GitHub only: regex for the release title, first group is the version. Without
   * it the version is the number in the tag, so "v1.14.9" gives "1.14.9".
   */
  pattern?: string | null
}

export type FoundVersion = {
  version: string
  /** YYYY-MM-DD */
  releaseDate: string
  /** Human-readable page to double-check the version against. */
  sourceUrl: string
  /** Every released version line of the product, if the source lists them. */
  cycles?: ReleaseCycle[]
}

export type ReleaseCycle = {
  /** E.g. "13" for Debian 13.x. */
  name: string
  /** When the line first came out, YYYY-MM-DD. */
  releaseDate: string
}

export type VersionCheckStatus = 'pending' | 'error' | 'rejected' | 'accepted' | 'up-to-date'
