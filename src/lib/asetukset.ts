import type { Tyyli } from './tyylit'

/**
 * Hakuasetusten sallitut avaimet. Erillään aineistoista, jotta osoitteen
 * käsittely ja lomake eivät riipu raskaista moduuleista.
 */

export const SUKUPUOLET = ['nainen', 'mies'] as const
export type Sukupuoli = (typeof SUKUPUOLET)[number]

/** Tilastot perustuvat DVV:n dataan, historia käsin koottuihin arvioihin. */
export const OSIOJARJESTYS = ['tilastot', 'historia'] as const
export type Osio = (typeof OSIOJARJESTYS)[number]

/** Koko Suomi käyttää osion omaa dataa, muut perinteet omia arvioitaan. */
export const PERINNEJARJESTYS = [
  'kaikki',
  'suomenruotsalainen',
  'ortodoksinen',
] as const
export type Perinne = (typeof PERINNEJARJESTYS)[number]

/** Osion sallitut arvot ja oletusvuosi. */
export interface OsionRajat {
  oletusvuosi: number
  min: number
  max: number
  kirjaimet: readonly string[]
  tyylit: readonly Tyyli[]
}

/** Onko arvo kokonaisluku väliltä min–max. */
export const vuosiValilla = (
  vuosi: number,
  { min, max }: { min: number; max: number },
) => Number.isInteger(vuosi) && vuosi >= min && vuosi <= max
