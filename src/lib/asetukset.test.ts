import { describe, expect, it } from 'vitest'
import { vuosiValilla } from './asetukset'

describe('vuosiValilla', () => {
  const rajat = { min: 1900, max: 2026 }

  it('hyväksyy rajat ja niiden välin', () => {
    expect(vuosiValilla(1900, rajat)).toBe(true)
    expect(vuosiValilla(1950, rajat)).toBe(true)
    expect(vuosiValilla(2026, rajat)).toBe(true)
  })

  it('hylkää rajojen ulkopuoliset, desimaaliluvut ja NaN:n', () => {
    expect(vuosiValilla(1899, rajat)).toBe(false)
    expect(vuosiValilla(2027, rajat)).toBe(false)
    expect(vuosiValilla(1950.5, rajat)).toBe(false)
    expect(vuosiValilla(Number('abc'), rajat)).toBe(false)
  })
})
