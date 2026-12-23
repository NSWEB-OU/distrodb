import type { Payload } from 'payload'
import { compareVersions } from './compare'
import { fetchJson, fetchLatestVersion, type FetchJson } from './providers'
import type { FoundVersion, VersionCheckStatus, VersionSource } from './types'

// payload-types.ts is gitignored/regenerated on demand, so these shapes are
// spelled out instead of relying on it being present at typecheck time.
type DistroRow = {
  id: number
  slug: string
  name: string
  latestVersion?: string | null
  versionSource: VersionSource
}
type CheckRow = {
  id: number
  status: VersionCheckStatus
  foundVersion?: string | null
  updatedAt: string
}
type CheckResult = {
  status: VersionCheckStatus
  error: string | null
  foundVersion?: string
  foundReleaseDate?: string
  sourceUrl?: string
}

export type VersionCheckSummary = Record<VersionCheckStatus, number>

function isStillRejected(current: string, found: FoundVersion, previous: CheckRow): boolean {
  const rejected = previous.foundVersion ?? ''
  return (
    previous.status === 'rejected' &&
    compareVersions(found.version, rejected) <= 0 &&
    compareVersions(current, rejected) < 0
  )
}

function resolveResult(
  current: string,
  found: FoundVersion,
  previous: CheckRow | undefined,
): CheckResult {
  // A rejection holds until the source reports something newer. The rejected
  // version stays on record, so a source that rolls back and returns to it
  // doesn't queue it again.
  if (previous && isStillRejected(current, found, previous)) {
    return { status: 'rejected', error: null }
  }
  return {
    status: compareVersions(found.version, current) > 0 ? 'pending' : 'up-to-date',
    error: null,
    foundVersion: found.version,
    foundReleaseDate: found.releaseDate,
    sourceUrl: found.sourceUrl,
  }
}

function resolveFailure(error: string, previous: CheckRow | undefined): CheckResult {
  // Don't lose a pending or rejected difference over a temporary outage.
  const keepStatus = previous?.status === 'pending' || previous?.status === 'rejected'
  return { status: keepStatus ? previous.status : 'error', error }
}

/** Returns null if there was nothing to save: the distro is gone or the check was just reviewed. */
async function checkDistro(
  payload: Payload,
  { id, slug, versionSource }: DistroRow,
  getJson: FetchJson,
): Promise<VersionCheckStatus | null> {
  const outcome: FoundVersion | { error: string } = await fetchLatestVersion(
    versionSource,
    getJson,
  ).catch((error: unknown) => ({ error: error instanceof Error ? error.message : String(error) }))

  // Read only after the request: an admin may have edited the distro or
  // reviewed its check while it was in flight.
  const distro = (await payload.findByID({
    collection: 'distros',
    id,
    depth: 0,
    disableErrors: true,
  })) as unknown as DistroRow | null
  if (!distro) return null
  const existing = await payload.find({
    collection: 'version-checks',
    where: { distro: { equals: id } },
    limit: 1,
    depth: 0,
  })
  const previous = existing.docs[0] as unknown as CheckRow | undefined

  const currentVersion = distro.latestVersion ?? ''
  const result =
    'error' in outcome
      ? resolveFailure(outcome.error, previous)
      : resolveResult(currentVersion, outcome, previous)
  const data = {
    ...result,
    distro: id,
    name: distro.name,
    // A failed fetch keeps the previously found version, so keep the site version
    // it was compared with too: accepting relies on that pair (see VersionChecks.ts).
    ...(previous && 'error' in outcome ? {} : { currentVersion }),
    checkedAt: new Date().toISOString(),
  }

  if (previous) {
    const { docs, errors } = await payload.update({
      collection: 'version-checks',
      where: { id: { equals: previous.id }, updatedAt: { equals: previous.updatedAt } },
      data,
    })
    if (errors.length > 0) throw new Error(`Failed to save ${slug}: ${errors[0].message}`)
    if (docs.length === 0) {
      payload.logger.info(`${slug}: reviewed during the check, skipped`)
      return null
    }
  } else {
    await payload.create({ collection: 'version-checks', data })
  }

  if ('error' in outcome) {
    payload.logger.warn(`Version check failed for ${slug}: ${outcome.error}`)
    return 'error'
  }
  if (result.status === 'pending') {
    payload.logger.info(`${slug}: ${currentVersion || '(none)'} -> ${outcome.version}`)
  }
  return result.status
}

/**
 * Compares distros that have a `versionSource` with that source and stores the
 * outcome in `version-checks`. Never writes to `distros` - accepting a check in
 * the admin UI does that (see collections/VersionChecks.ts).
 */
export async function runVersionChecks(
  payload: Payload,
  { getJson = fetchJson, slugs }: { getJson?: FetchJson; slugs?: string[] } = {},
): Promise<VersionCheckSummary> {
  const summary: VersionCheckSummary = {
    pending: 0,
    error: 0,
    rejected: 0,
    accepted: 0,
    'up-to-date': 0,
  }

  // Several distros can share a product (Ubuntu and its flavours).
  const responses = new Map<string, Promise<unknown>>()
  const getJsonOnce: FetchJson = (url) => {
    const response = responses.get(url) ?? getJson(url)
    responses.set(url, response)
    return response
  }

  const { docs } = await payload.find({
    collection: 'distros',
    where: {
      'versionSource.provider': { exists: true },
      ...(slugs ? { slug: { in: slugs } } : {}),
    },
    pagination: false,
    depth: 0,
    sort: 'slug',
  })

  for (const distro of docs as unknown as DistroRow[]) {
    const status = await checkDistro(payload, distro, getJsonOnce)
    if (status) summary[status]++
  }
  return summary
}
