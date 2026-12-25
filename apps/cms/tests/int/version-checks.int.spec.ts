// @vitest-environment node

import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { runVersionChecks } from '@/version-check/run'
import type { FetchBody } from '@/version-check/providers'
import { inTransaction } from '@/version-check/transaction'

const SLUG = 'version-check-test-distro'

let payload: Payload
let distroId: number

const upstream =
  (version: string, date: string): FetchBody =>
  async () => ({
    result: { releases: [{ name: version, releaseDate: date, isLts: false, latest: null }] },
  })

const cycles =
  (...releases: [name: string, date: string, latest: string, latestDate: string][]): FetchBody =>
  async () => ({
    result: {
      releases: releases.map(([name, releaseDate, latest, date]) => ({
        name,
        releaseDate,
        isLts: false,
        latest: { name: latest, date },
      })),
    },
  })

const run = (getBody: FetchBody) => runVersionChecks(payload, { getBody, slugs: [SLUG] })

const getCheck = async () => {
  const { docs } = await payload.find({
    collection: 'version-checks',
    where: { distro: { equals: distroId } },
    depth: 0,
  })
  return docs[0]
}

/** Runs `other` while `change` is written but not committed yet, then commits it. */
const duringUncommitted = async <T>(
  change: Parameters<typeof inTransaction<unknown>>[1],
  other: () => Promise<T>,
): Promise<T> => {
  let pending: Promise<T> | undefined
  await inTransaction(payload, async (req) => {
    await change(req)
    pending = other()
    pending.catch(() => {})
    // Long enough for `other` to reach the row held by this transaction.
    await new Promise((resolve) => setTimeout(resolve, 300))
  })
  return pending as Promise<T>
}

const deleteTestDistro = () =>
  payload.delete({ collection: 'distros', where: { slug: { equals: SLUG } } })

describe('version checks', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    await deleteTestDistro()
    const distro = await payload.create({
      collection: 'distros',
      data: {
        slug: SLUG,
        name: 'Version Check Test',
        description: 'test',
        longDescription: 'test',
        releaseModel: 'fixed',
        difficulty: 'beginner',
        website: 'https://example.com',
        download: 'https://example.com',
        latestVersion: '1.0',
        releaseDate: '2025-01-01',
        versionSource: { provider: 'endoflife', product: 'test-product' },
      },
    })
    distroId = distro.id as number
  })

  afterAll(async () => {
    if (payload) await deleteTestDistro()
  })

  it('queues a newer version without touching the distro', async () => {
    const summary = await run(upstream('1.1', '2025-02-01'))
    expect(summary.pending).toBe(1)
    expect(await getCheck()).toMatchObject({ status: 'pending', foundVersion: '1.1' })

    const distro = await payload.findByID({ collection: 'distros', id: distroId })
    expect(distro.latestVersion).toBe('1.0')
  })

  it('keeps a pending difference when the source is down', async () => {
    const summary = await run(async () => {
      throw new Error('source is down')
    })
    expect(summary.error).toBe(1)
    expect(await getCheck()).toMatchObject({
      status: 'pending',
      foundVersion: '1.1',
      error: 'source is down',
    })
  })

  it('hides a rejected version until a newer one appears', async () => {
    const { id } = await getCheck()
    await payload.update({ collection: 'version-checks', id, data: { status: 'rejected' } })

    await run(upstream('1.1', '2025-02-01'))
    expect(await getCheck()).toMatchObject({ status: 'rejected', error: null })

    await run(upstream('1.2', '2025-03-01'))
    expect(await getCheck()).toMatchObject({ status: 'pending', foundVersion: '1.2' })
  })

  it('remembers the rejected version when the source rolls back', async () => {
    const { id } = await getCheck()
    await payload.update({ collection: 'version-checks', id, data: { status: 'rejected' } })

    // Still newer than the site, then equal to it, then back again.
    for (const version of ['1.1', '1.0', '1.2']) {
      await run(upstream(version, '2025-02-01'))
      expect(await getCheck()).toMatchObject({ status: 'rejected', foundVersion: '1.2' })
    }

    await run(upstream('1.3', '2025-04-01'))
    expect(await getCheck()).toMatchObject({ status: 'pending', foundVersion: '1.3' })
  })

  it('does not undo a rejection made while the request was in flight', async () => {
    const { id } = await getCheck()
    await run(async (url) => {
      await payload.update({ collection: 'version-checks', id, data: { status: 'rejected' } })
      return upstream('1.3', '2025-04-01')(url)
    })
    expect((await getCheck()).status).toBe('rejected')
  })

  it('refuses to accept a check once the distro has changed', async () => {
    await run(upstream('1.4', '2025-05-01'))
    const { id } = await getCheck()
    await payload.update({
      collection: 'distros',
      id: distroId,
      data: { latestVersion: '1.5', releaseDate: '2025-06-01' },
    })

    await expect(
      payload.update({ collection: 'version-checks', id, data: { status: 'accepted' } }),
    ).rejects.toThrow('changed to "1.5"')
    expect((await getCheck()).status).toBe('pending')
    const distro = await payload.findByID({ collection: 'distros', id: distroId })
    expect(distro).toMatchObject({ latestVersion: '1.5', releaseDate: '2025-06-01' })
  })

  it('still refuses a stale check after a failed fetch', async () => {
    await run(async () => {
      throw new Error('source is down')
    })
    const check = await getCheck()
    expect(check).toMatchObject({ status: 'pending', foundVersion: '1.4', currentVersion: '1.0' })

    await expect(
      payload.update({
        collection: 'version-checks',
        id: check.id,
        data: { status: 'accepted' },
      }),
    ).rejects.toThrow('changed to "1.5"')
  })

  it('keeps a rejection committed while the check was being saved', async () => {
    await run(upstream('1.6', '2025-07-01'))
    const { id } = await getCheck()

    await duringUncommitted(
      (req) =>
        payload.update({
          collection: 'version-checks',
          id,
          data: { status: 'rejected' },
          req,
        }),
      () => run(upstream('1.6', '2025-07-01')),
    )
    expect((await getCheck()).status).toBe('rejected')
  })

  it('refuses to accept while the distro is being changed', async () => {
    const { id } = await getCheck()
    const accept = duringUncommitted(
      (req) =>
        payload.update({
          collection: 'distros',
          id: distroId,
          data: { latestVersion: '1.5.1' },
          req,
        }),
      () => payload.update({ collection: 'version-checks', id, data: { status: 'accepted' } }),
    )
    await expect(accept).rejects.toThrow('changed to "1.5.1"')
    const distro = await payload.findByID({ collection: 'distros', id: distroId })
    expect(distro.latestVersion).toBe('1.5.1')
  })

  it('copies an accepted version to the distro', async () => {
    await run(upstream('1.7', '2025-08-01'))
    const { id } = await getCheck()
    await payload.update({ collection: 'version-checks', id, data: { status: 'accepted' } })

    const distro = await payload.findByID({ collection: 'distros', id: distroId })
    expect(distro).toMatchObject({ latestVersion: '1.7', releaseDate: '2025-08-01' })

    await run(upstream('1.7', '2025-08-01'))
    expect((await getCheck()).status).toBe('up-to-date')
  })

  it('reviews a version from a project that restarted its numbering', async () => {
    await payload.update({
      collection: 'distros',
      id: distroId,
      data: { latestVersion: '42.3', releaseDate: '2017-07-26' },
    })
    await run(upstream('16.1', '2026-11-03'))
    const check = await getCheck()
    expect(check).toMatchObject({ status: 'pending', foundVersion: '16.1' })

    await payload.update({
      collection: 'version-checks',
      id: check.id,
      data: { status: 'rejected' },
    })
    // The source rolls back to the old numbering and returns.
    for (const [version, date] of [
      ['42.3', '2017-07-26'],
      ['16.1', '2026-11-03'],
    ]) {
      await run(upstream(version, date))
      expect(await getCheck()).toMatchObject({ status: 'rejected', foundVersion: '16.1' })
    }

    await payload.update({
      collection: 'version-checks',
      id: check.id,
      data: { status: 'accepted' },
    })
    await run(upstream('16.1', '2026-11-03'))
    expect((await getCheck()).status).toBe('up-to-date')
    await run(upstream('42.3', '2017-07-26'))
    expect((await getCheck()).status).toBe('up-to-date')
  })

  it('queues a new major over a later point release of the old one', async () => {
    await payload.update({
      collection: 'distros',
      id: distroId,
      data: { latestVersion: '12.13', releaseDate: '2026-01-10' },
    })
    await run(
      cycles(
        ['13', '2025-08-09', '13.0', '2025-08-09'],
        ['12', '2023-06-10', '12.13', '2026-01-10'],
      ),
    )
    expect(await getCheck()).toMatchObject({ status: 'pending', foundVersion: '13.0' })
  })

  it('survives overlapping runs that both create the first check', async () => {
    await payload.delete({ collection: 'version-checks', where: { distro: { equals: distroId } } })
    const source = upstream('13.1', '2026-02-01')

    const summaries = await Promise.all([run(source), run(source), run(source)])
    expect(summaries.map(({ pending }) => pending)).toEqual([1, 1, 1])
    const { totalDocs } = await payload.count({
      collection: 'version-checks',
      where: { distro: { equals: distroId } },
    })
    expect(totalDocs).toBe(1)
  })

  it('is invisible to anonymous API users', async () => {
    await expect(
      payload.find({ collection: 'version-checks', overrideAccess: false }),
    ).rejects.toThrow()

    const distro = await payload.findByID({
      collection: 'distros',
      id: distroId,
      overrideAccess: false,
    })
    expect(distro.versionSource).toBeUndefined()
  })

  it('is removed together with its distro', async () => {
    await payload.delete({ collection: 'distros', id: distroId })
    expect(await getCheck()).toBeUndefined()
  })
})
