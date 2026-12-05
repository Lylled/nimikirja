import { useEffect, useMemo, useState } from 'react'
import type { Alue } from './lib/alueet'
import {
  luokittele,
  type NimiData,
  type Rajat,
  type Tulos,
} from './lib/generator'
import { luoSatunnainen } from './lib/random'
import type { GeneroituSukunimi, Nimimuoto } from './lib/sukunimet'

type SukunimiModuuli = typeof import('./lib/sukunimet')

/** Isän nimi arvotaan noin 30 vuotta aiemmin syntyneiden nimistä. */
const ISAN_IKA = 30

export interface SukunimiAsetukset {
  /** Kun sukunimet ovat pois päältä, sukunimiaineistoa ei ladata. */
  kaytossa: boolean
  tulos: Tulos
  data: NimiData
  rajat: Rajat
  vuosi: number
  siemen: number
  alue: Alue
  muoto: Nimimuoto
  ruotsiksi: boolean
}

/**
 * Arpoo jokaiselle generoidulle etunimelle suku- tai isännimen. Sukunimien
 * aineisto ladataan vasta, kun sukunimet otetaan käyttöön.
 */
export function useSukunimet({
  kaytossa,
  tulos,
  data,
  rajat,
  vuosi,
  siemen,
  alue,
  muoto,
  ruotsiksi,
}: SukunimiAsetukset): Map<string, GeneroituSukunimi> {
  const [moduuli, setModuuli] = useState<SukunimiModuuli | null>(null)

  useEffect(() => {
    if (kaytossa && !moduuli) void import('./lib/sukunimet').then(setModuuli)
  }, [kaytossa, moduuli])

  // Isien nimet eivät riipu siemenestä, joten niitä ei lasketa uudelleen
  // jokaisella arvonnalla.
  const isat = useMemo(() => {
    if (!kaytossa) return []
    const isanVuosi = Math.max(data.jaksot[0].alku, vuosi - ISAN_IKA)
    return luokittele(isanVuosi, 'mies', data, rajat)
  }, [kaytossa, data, vuosi, rajat])

  return useMemo(() => {
    const tulokset = new Map<string, GeneroituSukunimi>()
    if (!kaytossa || !moduuli) return tulokset
    const satunnainen = luoSatunnainen((siemen ^ 0x9e3779b9) >>> 0)
    for (const n of Object.values(tulos).flat()) {
      tulokset.set(
        n.nimi,
        moduuli.generoiSukunimi(
          { vuosi, sukupuoli: n.sukupuoli, alue, muoto, isat, ruotsiksi },
          satunnainen,
        ),
      )
    }
    return tulokset
  }, [kaytossa, moduuli, tulos, isat, vuosi, siemen, alue, muoto, ruotsiksi])
}
