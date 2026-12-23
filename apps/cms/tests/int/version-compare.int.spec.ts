import { describe, expect, it } from 'vitest'
import { isNewerRelease, type Release } from '@/version-check/compare'
import type { ReleaseCycle } from '@/version-check/types'

const release = (version: string, releaseDate?: string): Release => ({ version, releaseDate })

/** Asserts the order both ways round. */
const expectNewer = (newer: Release, older: Release, cycles?: ReleaseCycle[]) => {
  expect(isNewerRelease(newer, older, cycles)).toBe(true)
  expect(isNewerRelease(older, newer, cycles)).toBe(false)
}

const DEBIAN = [
  { name: '13', releaseDate: '2025-08-09' },
  { name: '12', releaseDate: '2023-06-10' },
]
const LEAP = [
  { name: '16.1', releaseDate: '2026-11-03' },
  { name: '15.6', releaseDate: '2024-06-12' },
  { name: '42.3', releaseDate: '2017-07-26' },
]

describe('isNewerRelease', () => {
  it('orders by number without cycles, whatever the dates', () => {
    expectNewer(release('1.10', '2025-01-01'), release('1.9', '2026-01-01'))
    expectNewer(release('13.0', '2025-08-09'), release('12.13', '2026-01-10'))
    expect(isNewerRelease(release('6', '2026-01-01'), release('6.0.0', '2025-01-01'))).toBe(false)
  })

  it('ignores later point releases of an older cycle', () => {
    expectNewer(release('13.0', '2025-08-09'), release('12.13', '2026-01-10'), DEBIAN)
    expectNewer(release('13.8'), release('13.5 "Trixie"'), DEBIAN)
  })

  it('follows cycle dates when the numbering restarted', () => {
    expectNewer(release('16.1'), release('42.3'), LEAP)
    expectNewer(release('15.6'), release('42.3'), LEAP)
    expectNewer(release('16.1'), release('15.6'), LEAP)
  })

  it('uses the release date of a version the source no longer lists', () => {
    const withdrawn = LEAP.filter(({ name }) => name !== '16.1')
    expectNewer(release('16.1', '2026-11-03'), release('42.3'), withdrawn)
  })
})
