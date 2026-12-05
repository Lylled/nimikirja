import type { Alue } from './alueet'
import {
  HISTORIADATA,
  HISTORIARAJAT,
  OLETUSDATA,
  OLETUSRAJAT,
  PERINNEDATA,
  kaytetytAlkukirjaimet,
  rajaaJaksot,
  vuosivali,
  type Kategoria,
  type NimiData,
  type Rajat,
} from './generator'
import type { Nimimuoto } from './sukunimet'
import { TYYLIT } from './tyylit'
import type { OsionRajat } from './url'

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

export interface Huomio {
  otsikko: string
  teksti: string
}

/** Miten aineiston nimet jaetaan yleisyyskategorioihin ja miten ne kuvataan. */
interface Luokittelu {
  rajat: Rajat
  kuvaukset: Record<Kategoria, string>
}

const TILASTOLUOKITTELU: Luokittelu = {
  rajat: OLETUSRAJAT,
  kuvaukset: {
    hyvinYleinen: `Aikakauden ${OLETUSRAJAT.hyvinYleinen} suosituinta`,
    yleinen: `Sijat ${OLETUSRAJAT.hyvinYleinen + 1}–${OLETUSRAJAT.yleinen}`,
    harvinaisempi: 'Tuttu, mutta ei tavallisin',
  },
}

/** Arvioidut listat ovat lyhyitä, joten niillä on omat rajansa. */
const ARVIOLUOKITTELU: Luokittelu = {
  rajat: HISTORIARAJAT,
  kuvaukset: {
    hyvinYleinen: 'Aikakauden yleisimpiä',
    yleinen: 'Tavallisia nimiä',
    harvinaisempi: 'Tuttu, mutta ei tavallisin',
  },
}

export interface OsionTiedot extends OsionRajat {
  otsikko: string
  data: NimiData
  luokittelu: Luokittelu
  /** Ovatko nimet arvioita eivätkä tilastotietoa. */
  arvioitu: boolean
  /** Miten hahmon suku- tai isännimi muodostetaan. */
  nimimuoto: Nimimuoto
  huomio?: Huomio
  lahde: string
}

export interface PerinteenTiedot {
  nimi: string
  huomio?: Huomio
  lahde?: string
  /** Tiedosto, jonka alussa lähteet on lueteltu. */
  lahdetiedosto?: string
  /** Perinne määrää sukunimien alueen. */
  alue?: Alue
  /** Isännimi annetaan suoraan ruotsiksi. */
  ruotsiksi?: boolean
}

export const PERINTEET: Record<Perinne, PerinteenTiedot> = {
  kaikki: { nimi: 'Koko Suomi' },
  suomenruotsalainen: {
    nimi: 'Suomenruotsalainen',
    huomio: {
      otsikko: 'Suomenruotsalaiset nimet ovat arvioita, eivät tilastotietoa.',
      teksti:
        'Väestötiedoissa nimiä ei eritellä äidinkielen mukaan, joten listat on koottu nimihistorian ja DVV:n vuosittaisten nimitiedotteiden pohjalta.',
    },
    lahde:
      'Arviot perustuvat nimihistorian yleistietoon ja DVV:n tiedotteisiin ruotsinkielisille lapsille annetuista nimistä.',
    lahdetiedosto: 'data/traditions/suomenruotsalainen.txt',
    alue: 'rannikko',
    ruotsiksi: true,
  },
  ortodoksinen: {
    nimi: 'Ortodoksinen',
    huomio: {
      otsikko: 'Ortodoksiset nimet ovat arvioita, eivät tilastotietoa.',
      teksti:
        'Listat perustuvat karjalaisten ortodoksien nimistön tutkimuksiin ja uudemmilta ajoilta yleistietoon; 1990-luvulta mukana ovat myös venäjänkielisten nimet. Suluissa on kirkonkirjoihin kirjattu kirkkoslaavilainen tai venäläinen muoto.',
    },
    lahde:
      'Arviot perustuvat Outi Patronen (Virittäjä 1/2020) ja Denis Kuzminin (ESUKA – JEFUL 2022) tutkimuksiin karjalaisten ortodoksien nimistä.',
    lahdetiedosto: 'data/traditions/ortodoksinen.txt',
    alue: 'karjala',
  },
}

/** Perinteen aineisto rajattuna osion vuosiin. */
const perinteenData = (
  perinne: Exclude<Perinne, 'kaikki'>,
  { min, max }: { min: number; max: number },
) => rajaaJaksot(PERINNEDATA[perinne], min, max)

/**
 * Täydentää osion vuodet ja sallitut alkukirjaimet aineistosta. Osoitteesta
 * luettavat kirjaimet sallitaan kaikista osion perinteistä.
 */
function osio(
  tiedot: Omit<OsionTiedot, 'min' | 'max' | 'kirjaimet'>,
): OsionTiedot {
  const vuodet = vuosivali(tiedot.data)
  const perinteet = PERINNEJARJESTYS.filter((p) => p !== 'kaikki').map((p) =>
    perinteenData(p, vuodet),
  )
  return {
    ...tiedot,
    ...vuodet,
    kirjaimet: kaytetytAlkukirjaimet(tiedot.data, ...perinteet),
  }
}

export const OSIOT: Record<Osio, OsionTiedot> = {
  tilastot: osio({
    otsikko: 'Modernit nimet',
    data: OLETUSDATA,
    luokittelu: TILASTOLUOKITTELU,
    arvioitu: false,
    // Vuodesta 1900 alkaen hahmolla on aina sukunimi.
    nimimuoto: 'suku',
    oletusvuosi: 1925,
    tyylit: TYYLIT.filter((t) => !t.vainHistoria).map((t) => t.avain),
    lahde:
      'Nimet perustuvat syntymävuosikymmenen yleisimpiin etunimiin. Luvuissa ovat mukana myös toiset ja kolmannet etunimet. Lähde: Digi- ja väestötietovirasto, Nimipalvelu ja Väestötietojärjestelmän suomalaisten nimiaineistot (CC BY 4.0).',
  }),
  historia: osio({
    otsikko: 'Historialliset nimet',
    data: HISTORIADATA,
    luokittelu: ARVIOLUOKITTELU,
    arvioitu: true,
    // Nimimuoto valitaan aikakauden ja alueen mukaan.
    nimimuoto: 'auto',
    oletusvuosi: 1850,
    tyylit: TYYLIT.map((t) => t.avain),
    huomio: {
      otsikko: 'Nimet ovat arvioita, eivät tilastotietoa.',
      teksti:
        'Ennen vuotta 1900 syntyneistä ei ole kattavaa nimitilastoa, joten yleisyysjärjestys on suuntaa antava. Suluissa on muoto, jolla nimi tavallisesti kirjattiin ruotsinkielisiin kirkonkirjoihin.',
    },
    lahde:
      'Arviot on koottu nimihistorian yleistiedon pohjalta ja tarkistettu suuntaa antavasti HisKi-hakemiston kastettujen otosta (1890) ja julkaistuja nimitutkimuksia vasten.',
  }),
}

/** Osion ja nimiperinteen yhdistelmästä johdettu aineisto ja sen kuvaus. */
export interface ValittuAineisto {
  data: NimiData
  luokittelu: Luokittelu
  huomio?: Huomio
  lahde: string
  lahdetiedosto?: string
  /** Nimikortin arvioidun yleisyyden otsikko; vain arvioiduille aineistoille. */
  arvionOtsikko?: string
}

export function valitseAineisto(
  osioAvain: Osio,
  perinne: Perinne,
): ValittuAineisto {
  const tiedot = OSIOT[osioAvain]
  const perinteenTiedot = PERINTEET[perinne]
  const vuodet = `${tiedot.min}–${tiedot.max}`
  if (perinne === 'kaikki') {
    return {
      data: tiedot.data,
      luokittelu: tiedot.luokittelu,
      huomio: tiedot.huomio,
      lahde: tiedot.lahde,
      arvionOtsikko: tiedot.arvioitu
        ? `Arvioitu yleisyys ${vuodet}`
        : undefined,
    }
  }
  // Perinteiden arviot ovat lyhyitä listoja kuten historialliset nimet.
  return {
    data: perinteenData(perinne, tiedot),
    luokittelu: ARVIOLUOKITTELU,
    huomio: perinteenTiedot.huomio,
    lahde: perinteenTiedot.lahde ?? tiedot.lahde,
    lahdetiedosto: perinteenTiedot.lahdetiedosto,
    arvionOtsikko: `Arvioitu yleisyys ${vuodet}, ${perinteenTiedot.nimi.toLocaleLowerCase('fi')} nimiperinne`,
  }
}
