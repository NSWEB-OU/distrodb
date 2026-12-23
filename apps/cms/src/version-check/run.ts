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
}
type CheckResult = {
  status: VersionCheckStatus
  error: string | null
  foundVersion?: string
  foundReleaseDate?: string
  sourceUrl?: string
}

export type VersionCheckSummary = Record<VersionCheckStatus, number>

function resolveStatus(
  current: string,
  found: FoundVersion,
  previous: CheckRow | undefined,
): VersionCheckStatus {
  if (compareVersions(found.version, current) <= 0) return 'up-to-date'
  // A rejection holds until the source reports something newer.
  const stillRejected =
    previous?.status === 'rejected' &&
    compareVersions(found.version, previous.foundVersion ?? '') <= 0
  return stillRejected ? 'rejected' : 'pending'
}

async function checkDistro(
  payload: Payload,
  distro: DistroRow,
  getJson: FetchJson,
): Promise<VersionCheckStatus> {
  const existing = await payload.find({
    collection: 'version-checks',
    where: { distro: { equals: distro.id } },
    limit: 1,
    depth: 0,
  })
  const previous = existing.docs[0] as unknown as CheckRow | undefined
  const save = async (data: CheckResult): Promise<void> => {
    const row = {
      ...data,
      distro: distro.id,
      name: distro.name,
      currentVersion: distro.latestVersion ?? '',
      checkedAt: new Date().toISOString(),
    }
    if (previous) {
      await payload.update({ collection: 'version-checks', id: previous.id, data: row })
    } else {
      await payload.create({ collection: 'version-checks', data: row })
    }
  }

  let found: FoundVersion
  try {
    found = await fetchLatestVersion(distro.versionSource, getJson)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    payload.logger.warn(`Version check failed for ${distro.slug}: ${message}`)
    // Don't lose a pending or rejected difference over a temporary outage.
    const keepStatus = previous?.status === 'pending' || previous?.status === 'rejected'
    await save({ status: keepStatus ? previous.status : 'error', error: message })
    return 'error'
  }

  const status = resolveStatus(distro.latestVersion ?? '', found, previous)
  await save({
    status,
    error: null,
    foundVersion: found.version,
    foundReleaseDate: found.releaseDate,
    sourceUrl: found.sourceUrl,
  })
  if (status === 'pending') {
    payload.logger.info(`${distro.slug}: ${distro.latestVersion || '(none)'} -> ${found.version}`)
  }
  return status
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
    summary[await checkDistro(payload, distro, getJsonOnce)]++
  }
  return summary
}
