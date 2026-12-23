import type { Payload, PayloadRequest } from 'payload'
import { isNewerRelease, type Release } from './compare'
import { fetchJson, fetchLatestVersion, type FetchJson } from './providers'
import { inTransaction, lockCheckRun, lockRows } from './transaction'
import type { FoundVersion, VersionCheckStatus, VersionSource } from './types'

// payload-types.ts is gitignored/regenerated on demand, so these shapes are
// spelled out instead of relying on it being present at typecheck time.
type DistroRow = {
  id: number
  slug: string
  name: string
  latestVersion?: string | null
  releaseDate?: string | null
  versionSource: VersionSource
}
type CheckRow = {
  id: number
  status: VersionCheckStatus
  foundVersion?: string | null
  foundReleaseDate?: string | null
}
type CheckResult = {
  status: VersionCheckStatus
  error: string | null
  foundVersion?: string
  foundReleaseDate?: string
  sourceUrl?: string
}

export type VersionCheckSummary = Record<VersionCheckStatus, number>

function isStillRejected(current: Release, found: FoundVersion, previous: CheckRow): boolean {
  const rejected = {
    version: previous.foundVersion ?? '',
    releaseDate: previous.foundReleaseDate,
  }
  return (
    previous.status === 'rejected' &&
    !isNewerRelease(found, rejected, found.cycles) &&
    isNewerRelease(rejected, current, found.cycles)
  )
}

function resolveResult(
  current: Release,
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
    status: isNewerRelease(found, current, found.cycles) ? 'pending' : 'up-to-date',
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

type Outcome = FoundVersion | { error: string }

/** Returns null if the distro was deleted in the meantime. */
async function saveOutcome(
  req: PayloadRequest,
  id: number,
  outcome: Outcome,
): Promise<VersionCheckStatus | null> {
  const { payload } = req
  await lockCheckRun(req, id)
  // An admin reviewing this check now either finishes first and is seen below,
  // or waits and is applied on top.
  await lockRows(req, 'version_checks', 'distro_id', id)

  const distro = (await payload.findByID({
    collection: 'distros',
    id,
    depth: 0,
    disableErrors: true,
    req,
  })) as unknown as DistroRow | null
  if (!distro) return null
  const existing = await payload.find({
    collection: 'version-checks',
    where: { distro: { equals: id } },
    limit: 1,
    depth: 0,
    req,
  })
  const previous = existing.docs[0] as unknown as CheckRow | undefined

  const currentVersion = distro.latestVersion ?? ''
  const result =
    'error' in outcome
      ? resolveFailure(outcome.error, previous)
      : resolveResult(
          { version: currentVersion, releaseDate: distro.releaseDate },
          outcome,
          previous,
        )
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
    await payload.update({ collection: 'version-checks', id: previous.id, data, req })
  } else {
    await payload.create({ collection: 'version-checks', data, req })
  }

  if ('error' in outcome) {
    payload.logger.warn(`Version check failed for ${distro.slug}: ${outcome.error}`)
    return 'error'
  }
  if (result.status === 'pending') {
    payload.logger.info(`${distro.slug}: ${currentVersion || '(none)'} -> ${outcome.version}`)
  }
  return result.status
}

async function checkDistro(
  payload: Payload,
  { id, versionSource }: DistroRow,
  getJson: FetchJson,
): Promise<VersionCheckStatus | null> {
  // Fetched before the transaction starts, so a slow source doesn't hold the lock.
  const outcome: Outcome = await fetchLatestVersion(versionSource, getJson).catch(
    (error: unknown) => ({ error: error instanceof Error ? error.message : String(error) }),
  )
  return inTransaction(payload, (req) => saveOutcome(req, id, outcome))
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
