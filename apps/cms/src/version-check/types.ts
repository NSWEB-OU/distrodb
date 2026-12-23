export type VersionProvider = 'endoflife' | 'archlinux'
export type VersionTrack = 'latest' | 'lts'

export type VersionSource = {
  provider: VersionProvider
  /** endoflife.date product slug, e.g. "linuxmint". Unused for archlinux. */
  product?: string | null
  track?: VersionTrack | null
}

export type FoundVersion = {
  version: string
  /** YYYY-MM-DD */
  releaseDate: string
  /** Human-readable page to double-check the version against. */
  sourceUrl: string
}

export type VersionCheckStatus = 'pending' | 'error' | 'rejected' | 'accepted' | 'up-to-date'
