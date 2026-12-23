import { describe, expect, it } from 'vitest'
import { isNewerRelease } from '@/version-check/compare'

const release = (version: string, releaseDate?: string) => ({ version, releaseDate })

describe('isNewerRelease', () => {
  it('goes by number within one major, whatever the dates', () => {
    expect(isNewerRelease(release('1.10', '2025-01-01'), release('1.9', '2026-01-01'))).toBe(true)
    expect(isNewerRelease(release('6', '2026-01-01'), release('6.0.0', '2025-01-01'))).toBe(false)
  })

  it('goes by date across majors, consistently in both directions', () => {
    const old = release('42.3', '2017-07-26')
    expect(isNewerRelease(release('16.1', '2026-11-03'), old)).toBe(true)
    expect(isNewerRelease(old, release('16.1', '2026-11-03'))).toBe(false)
    expect(isNewerRelease(release('13.2', '2014-11-04'), old)).toBe(false)
    expect(isNewerRelease(old, release('13.2', '2014-11-04'))).toBe(true)
  })

  it('falls back to the number without distinct dates', () => {
    expect(isNewerRelease(release('10.3', '2026-11-16'), release('9.9', '2026-11-16'))).toBe(true)
    expect(isNewerRelease(release('16.1', '2026-11-03'), release('42.3'))).toBe(false)
  })

  it('ignores later patches for an older branch of the same major', () => {
    expect(isNewerRelease(release('26.04.2', '2027-02-01'), release('26.10', '2026-10-15'))).toBe(
      false,
    )
  })
})
