// @vitest-environment node

import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { runVersionChecks } from '@/version-check/run'
import type { FetchJson } from '@/version-check/providers'

const SLUG = 'version-check-test-distro'

let payload: Payload
let distroId: number

const upstream =
  (version: string, date: string): FetchJson =>
  async () => ({
    result: { releases: [{ name: version, releaseDate: date, isLts: false, latest: null }] },
  })

const run = (getJson: FetchJson) => runVersionChecks(payload, { getJson, slugs: [SLUG] })

const getCheck = async () => {
  const { docs } = await payload.find({
    collection: 'version-checks',
    where: { distro: { equals: distroId } },
    depth: 0,
  })
  return docs[0]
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

  it('copies an accepted version to the distro', async () => {
    const { id } = await getCheck()
    await payload.update({ collection: 'version-checks', id, data: { status: 'accepted' } })

    const distro = await payload.findByID({ collection: 'distros', id: distroId })
    expect(distro).toMatchObject({ latestVersion: '1.2', releaseDate: '2025-03-01' })

    await run(upstream('1.2', '2025-03-01'))
    expect((await getCheck()).status).toBe('up-to-date')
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
