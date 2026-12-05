// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  HISTORIADATA,
  HISTORIARAJAT,
  OLETUSDATA,
  OLETUSRAJAT,
  generoi,
} from './lib/generator'
import { useSukunimet, type SukunimiAsetukset } from './useSukunimet'

const asetukset = (muutokset: Partial<SukunimiAsetukset> = {}) => {
  const vuosi = muutokset.vuosi ?? 1950
  const data = muutokset.data ?? OLETUSDATA
  const rajat = muutokset.rajat ?? OLETUSRAJAT
  return {
    kaytossa: true,
    tulos: generoi({ vuosi, sukupuoli: 'nainen', siemen: 1, rajat }, data),
    data,
    rajat,
    vuosi,
    siemen: 1,
    alue: 'kaikki',
    muoto: 'suku',
    ruotsiksi: false,
    ...muutokset,
  } satisfies SukunimiAsetukset
}

const nimet = (a: SukunimiAsetukset) => Object.values(a.tulos).flat()

describe('useSukunimet', () => {
  it('ei arvo sukunimiä, kun ne eivät ole käytössä', async () => {
    const { result } = renderHook(() =>
      useSukunimet(asetukset({ kaytossa: false })),
    )
    // Annetaan mahdolliselle latauksellekin aikaa.
    await new Promise((r) => setTimeout(r, 20))
    expect(result.current.size).toBe(0)
  })

  it('arpoo jokaiselle nimelle sukunimen, kun aineisto on ladattu', async () => {
    const a = asetukset()
    const { result } = renderHook(() => useSukunimet(a))
    await waitFor(() => expect(result.current.size).toBe(nimet(a).length))
    for (const n of nimet(a)) {
      const suku = result.current.get(n.nimi)
      expect(suku?.muoto).toBe('suku')
      expect(suku?.sukunimi).toBeTruthy()
    }
  })

  it('sama siemen tuottaa samat sukunimet', async () => {
    const a = asetukset()
    const eka = renderHook(() => useSukunimet(a))
    const toka = renderHook(() => useSukunimet(a))
    await waitFor(() => expect(eka.result.current.size).toBeGreaterThan(0))
    await waitFor(() => expect(toka.result.current.size).toBeGreaterThan(0))
    expect([...toka.result.current]).toEqual([...eka.result.current])
  })

  it('ruotsiksi-asetus antaa isännimen suoraan ruotsiksi', async () => {
    const a = asetukset({
      data: HISTORIADATA,
      rajat: HISTORIARAJAT,
      vuosi: 1800,
      alue: 'rannikko',
      muoto: 'isa',
      ruotsiksi: true,
    })
    const { result } = renderHook(() => useSukunimet(a))
    await waitFor(() => expect(result.current.size).toBeGreaterThan(0))
    for (const suku of result.current.values()) {
      expect(suku.isannimi).toMatch(/dotter$/)
      expect(suku.kirjattuIsannimi).toBeUndefined()
    }
  })
})
