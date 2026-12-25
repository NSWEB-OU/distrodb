import type { FoundVersion, VersionSource, VersionTrack } from './types'

/** Resolves to parsed JSON, or to a string if the response is anything else. */
export type FetchBody = (url: string) => Promise<unknown>

const REQUEST_TIMEOUT_MS = 15_000

export const fetchBody: FetchBody = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
  if (!res.ok) throw new Error(`${url} responded with ${res.status}`)
  return res.headers.get('content-type')?.includes('json') ? res.json() : res.text()
}

type EndoflifeRelease = {
  name: string
  releaseDate: string
  isLts: boolean
  latest: { name: string; date: string | null } | null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isEndoflifeRelease(value: unknown): value is EndoflifeRelease {
  if (!isRecord(value)) return false
  const { name, releaseDate, isLts, latest } = value
  return (
    typeof name === 'string' &&
    typeof releaseDate === 'string' &&
    typeof isLts === 'boolean' &&
    (latest === null ||
      (isRecord(latest) &&
        typeof latest.name === 'string' &&
        (latest.date === null || typeof latest.date === 'string')))
  )
}

async function fetchEndoflife(
  product: string,
  track: VersionTrack,
  getBody: FetchBody,
  today: string,
): Promise<FoundVersion> {
  const body = await getBody(
    `https://endoflife.date/api/v1/products/${encodeURIComponent(product)}`,
  )
  const releases = isRecord(body) && isRecord(body.result) ? body.result.releases : undefined
  if (!Array.isArray(releases)) throw new Error(`Unexpected endoflife.date response for ${product}`)

  const released = releases
    .filter(isEndoflifeRelease)
    // Non-numeric cycles are separate product lines (e.g. Mint's "lmde7"), and
    // announced releases are listed before they ship.
    .filter((release) => /^\d/.test(release.name) && release.releaseDate <= today)
  const newest = released
    .filter((release) => track !== 'lts' || release.isLts)
    // By date, not number: openSUSE Leap went from 42.3 to 15.0.
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))[0]
  if (!newest) throw new Error(`No released "${track}" version of ${product} on endoflife.date`)

  return {
    version: newest.latest?.name ?? newest.name,
    releaseDate: newest.latest?.date ?? newest.releaseDate,
    sourceUrl: `https://endoflife.date/${product}`,
    cycles: released.map(({ name, releaseDate }) => ({ name, releaseDate })),
  }
}

async function fetchArchLinux(getBody: FetchBody): Promise<FoundVersion> {
  const body = await getBody('https://archlinux.org/releng/releases/json/')
  const latest = isRecord(body) ? body.latest_version : undefined
  if (!isRecord(body) || typeof latest !== 'string' || !Array.isArray(body.releases)) {
    throw new Error('Unexpected archlinux.org response')
  }

  const release: unknown = body.releases.find(
    (item: unknown) => isRecord(item) && item.version === latest,
  )
  if (!isRecord(release) || typeof release.release_date !== 'string') {
    throw new Error(`archlinux.org lists no release date for ${latest}`)
  }

  return {
    version: latest,
    releaseDate: release.release_date,
    sourceUrl: 'https://archlinux.org/releng/releases/',
  }
}

const CACHYOS_ISO_URL = 'https://mirror.cachyos.org/ISO/desktop/'

async function fetchCachyOS(getBody: FetchBody): Promise<FoundVersion> {
  // There is no API, only a directory listing with a folder per ISO. The folder
  // name is both the version and the build date: "261123/" is 2026-11-23.
  const body = await getBody(CACHYOS_ISO_URL)
  if (typeof body !== 'string') throw new Error('Unexpected mirror.cachyos.org response')

  const version = [...body.matchAll(/href="(\d{6})\/"/g)]
    .map((match) => match[1])
    .sort()
    .at(-1)
  if (!version) throw new Error('No ISO found on mirror.cachyos.org')

  return {
    version,
    releaseDate: `20${version.slice(0, 2)}-${version.slice(2, 4)}-${version.slice(4)}`,
    sourceUrl: CACHYOS_ISO_URL,
  }
}

type GithubRelease = {
  tag_name: string
  name: string | null
  published_at: string
  html_url: string
  prerelease: boolean
}

function isGithubRelease(value: unknown): value is GithubRelease {
  return (
    isRecord(value) &&
    typeof value.tag_name === 'string' &&
    (value.name === null || typeof value.name === 'string') &&
    typeof value.published_at === 'string' &&
    typeof value.html_url === 'string' &&
    typeof value.prerelease === 'boolean'
  )
}

// Some projects (e.g. ZimaOS) publish betas without the pre-release flag.
function isStable({ tag_name, prerelease }: GithubRelease): boolean {
  return !prerelease && !/(alpha|beta|preview|rc)[.-]?\d*$/i.test(tag_name)
}

async function fetchGithub(
  repo: string,
  pattern: string | null | undefined,
  getBody: FetchBody,
): Promise<FoundVersion> {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error(`"${repo}" is not an "owner/repo" name`)

  // "Latest" is chosen by the maintainers, unlike the newest date or number: it
  // isn't a patch for an older branch (Talos) or an old numbering (Vanilla OS).
  const url = `https://api.github.com/repos/${repo}/releases`
  let release = await getBody(`${url}/latest`)
  if (!isGithubRelease(release)) throw new Error(`Unexpected GitHub response for ${repo}`)
  if (!isStable(release)) {
    const recent = await getBody(`${url}?per_page=30`)
    release = Array.isArray(recent) ? recent.filter(isGithubRelease).find(isStable) : undefined
    if (!isGithubRelease(release)) throw new Error(`No recent stable release of ${repo} on GitHub`)
  }

  const version = pattern
    ? new RegExp(pattern).exec(release.name ?? '')?.[1]
    : /\d+(?:\.\d+)*/.exec(release.tag_name)?.[0]
  if (!version) {
    throw new Error(`No version found in GitHub release "${release.name ?? release.tag_name}"`)
  }

  return {
    version,
    releaseDate: release.published_at.slice(0, 10),
    sourceUrl: release.html_url,
  }
}

export async function fetchLatestVersion(
  source: VersionSource,
  getBody: FetchBody,
  today: string = new Date().toISOString().slice(0, 10),
): Promise<FoundVersion> {
  switch (source.provider) {
    case 'archlinux':
      return fetchArchLinux(getBody)
    case 'cachyos':
      return fetchCachyOS(getBody)
    case 'endoflife':
      if (!source.product) throw new Error('endoflife.date product slug is not set')
      return fetchEndoflife(source.product, source.track ?? 'latest', getBody, today)
    case 'github':
      if (!source.product) throw new Error('GitHub repository is not set')
      return fetchGithub(source.product, source.pattern, getBody)
  }
}
