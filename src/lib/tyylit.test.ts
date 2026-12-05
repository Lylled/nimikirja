import { describe, expect, it } from 'vitest'
import { NIMITYYLIT, TYYLIT } from './tyylit'

describe('tyylit', () => {
  const avaimet = TYYLIT.map((t) => t.avain)

  it('nimien tyylit ovat määriteltyjä tyylejä', () => {
    for (const [nimi, tyylit] of Object.entries(NIMITYYLIT)) {
      expect(tyylit.length, nimi).toBeGreaterThan(0)
      for (const t of tyylit) expect(avaimet, nimi).toContain(t)
    }
  })

  it('jokaista tyyliä käytetään ainakin yhdellä nimellä', () => {
    const kaytetyt = new Set(Object.values(NIMITYYLIT).flat())
    for (const avain of avaimet) expect(kaytetyt).toContain(avain)
  })
})
