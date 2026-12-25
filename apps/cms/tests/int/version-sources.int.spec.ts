import { describe, expect, it } from 'vitest'
import { compareVersions } from '@/version-check/compare'
import { DEFAULT_VERSION_SOURCES } from '@/version-check/default-sources'
import { fetchLatestVersion } from '@/version-check/providers'

const TODAY = '2026-12-23'

type ReleaseFixture = {
  name: string
  releaseDate: string
  isLts?: boolean
  latest?: { name: string; date: string | null } | null
}

const endoflife = (releases: ReleaseFixture[]) => async () => ({
  result: { releases: releases.map((r) => ({ isLts: false, latest: null, ...r })) },
})

describe('compareVersions', () => {
  it('compares numerically and ignores labels and trailing zeros', () => {
    expect(compareVersions('3.10', '3.9')).toBeGreaterThan(0)
    expect(compareVersions('13.8', '13.5 "Trixie"')).toBeGreaterThan(0)
    expect(compareVersions('6', '6.0.0')).toBe(0)
    expect(compareVersions('10', '10 Stream')).toBe(0)
    expect(compareVersions('1.0', '')).toBeGreaterThan(0)
  })
})

describe('fetchLatestVersion', () => {
  it('uses the latest point release and its date', async () => {
    const getBody = endoflife([
      {
        name: '13',
        releaseDate: '2025-08-09',
        latest: { name: '13.8', date: '2026-11-21' },
      },
    ])
    expect(
      await fetchLatestVersion({ provider: 'endoflife', product: 'debian' }, getBody, TODAY),
    ).toEqual({
      version: '13.8',
      releaseDate: '2026-11-21',
      sourceUrl: 'https://endoflife.date/debian',
      cycles: [{ name: '13', releaseDate: '2025-08-09' }],
    })
  })

  it('picks the newest cycle by date, not by number', async () => {
    const getBody = endoflife([
      { name: '42.3', releaseDate: '2017-07-26' },
      { name: '16.1', releaseDate: '2026-11-03' },
      { name: '15.6', releaseDate: '2024-06-12' },
    ])
    const found = await fetchLatestVersion(
      { provider: 'endoflife', product: 'opensuse' },
      getBody,
      TODAY,
    )
    expect(found.version).toBe('16.1')
  })

  it('skips unreleased versions and separate product lines', async () => {
    const getBody = endoflife([
      { name: '28', releaseDate: '2027-06-01' },
      { name: 'lmde7', releaseDate: '2026-12-20' },
      { name: '27', releaseDate: '2026-12-18' },
    ])
    const found = await fetchLatestVersion(
      { provider: 'endoflife', product: 'linuxmint' },
      getBody,
      TODAY,
    )
    expect(found.version).toBe('27')
  })

  it('follows only LTS releases on the lts track', async () => {
    const getBody = endoflife([
      { name: '26.10', releaseDate: '2026-10-15' },
      { name: '26.04', releaseDate: '2026-04-23', isLts: true },
    ])
    const found = await fetchLatestVersion(
      { provider: 'endoflife', product: 'ubuntu', track: 'lts' },
      getBody,
      TODAY,
    )
    expect(found.version).toBe('26.04')
  })

  it('reads the current Arch Linux ISO', async () => {
    const getBody = async () => ({
      latest_version: '2026.12.01',
      releases: [{ version: '2026.12.01', release_date: '2026-12-01' }],
    })
    const found = await fetchLatestVersion({ provider: 'archlinux' }, getBody, TODAY)
    expect(found).toMatchObject({ version: '2026.12.01', releaseDate: '2026-12-01' })
  })

  describe('CachyOS', () => {
    const listing = (...folders: string[]) =>
      folders.map((name) => `<a href="${name}/" title="${name}">${name}/</a>`).join('\n')

    it('reads the newest ISO folder on the mirror', async () => {
      const getBody = async () => listing('..', '261123', '261122', 'testing')
      expect(await fetchLatestVersion({ provider: 'cachyos' }, getBody)).toEqual({
        version: '261123',
        releaseDate: '2026-11-23',
        sourceUrl: 'https://mirror.cachyos.org/ISO/desktop/',
      })
    })

    it('rejects when the mirror lists no ISOs', async () => {
      await expect(
        fetchLatestVersion({ provider: 'cachyos' }, async () => listing('..')),
      ).rejects.toThrow('No ISO found')
    })
  })

  describe('GitHub Releases', () => {
    const release = (
      tag: string,
      date: string,
      fields: { name?: string; prerelease?: boolean } = {},
    ) => ({
      tag_name: tag,
      name: tag,
      published_at: `${date}T12:00:00Z`,
      html_url: `https://github.com/acme/os/releases/tag/${tag}`,
      prerelease: false,
      ...fields,
    })
    const github =
      (latest: unknown, recent: unknown[] = []) =>
      async (url: string) =>
        url.endsWith('/latest') ? latest : recent

    it('takes the number from the tag of the latest release', async () => {
      const found = await fetchLatestVersion(
        { provider: 'github', product: 'acme/os' },
        github(release('v1.14.9', '2026-12-22')),
      )
      expect(found).toEqual({
        version: '1.14.9',
        releaseDate: '2026-12-22',
        sourceUrl: 'https://github.com/acme/os/releases/tag/v1.14.9',
      })
    })

    it('falls back to the last stable release when the latest is an unflagged beta', async () => {
      const beta = release('1.8.1-beta1', '2026-11-23')
      const found = await fetchLatestVersion(
        { provider: 'github', product: 'acme/os' },
        github(beta, [
          beta,
          release('1.8.0-rc.2', '2026-10-20', { prerelease: true }),
          release('1.8.0', '2026-10-15'),
        ]),
      )
      expect(found.version).toBe('1.8.0')
    })

    it('extracts the version from the title with a pattern', async () => {
      const { pattern } = DEFAULT_VERSION_SOURCES.aurora
      const name = 'stable-20261222.1: Stable (F45.20261222, #34ca6d5)'
      const found = await fetchLatestVersion(
        { provider: 'github', product: 'acme/os', pattern },
        github(release('stable-20261222.1', '2026-12-22', { name })),
      )
      expect(found.version).toBe('45')
    })

    it('rejects when there is no version or the repository name is malformed', async () => {
      await expect(
        fetchLatestVersion(
          { provider: 'github', product: 'acme/os' },
          github(release('nightly', '2026-12-22')),
        ),
      ).rejects.toThrow('No version found')
      await expect(
        fetchLatestVersion({ provider: 'github', product: 'acme/os/../..' }, github(null)),
      ).rejects.toThrow('not an "owner/repo" name')
    })
  })

  it('rejects on an unexpected response', async () => {
    await expect(
      fetchLatestVersion({ provider: 'endoflife', product: 'debian' }, async () => ({}), TODAY),
    ).rejects.toThrow('Unexpected endoflife.date response')
  })
})
