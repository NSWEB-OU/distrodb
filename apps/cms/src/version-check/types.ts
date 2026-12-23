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
