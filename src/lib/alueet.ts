/**
 * Sukunimien alueet ja aikarajat. Erillään sukunimidatasta, jotta valikko ei
 * lataa sukunimiä ennen kuin niitä tarvitaan.
 */
export const ALUEET = [
  { arvo: 'kaikki', nimi: 'Koko Suomi' },
  { arvo: 'lansi', nimi: 'Länsi-Suomi' },
  { arvo: 'ita', nimi: 'Itä-Suomi' },
  { arvo: 'pohjanmaa', nimi: 'Pohjanmaa' },
  { arvo: 'karjala', nimi: 'Karjala' },
  { arvo: 'lappi', nimi: 'Lappi' },
  { arvo: 'rannikko', nimi: 'Ruotsinkielinen rannikko' },
] as const

export type Alue = (typeof ALUEET)[number]['arvo']

/** Siirtymä isännimistä sukunimiin (1880–1919) ja sukunimilaki 1920. */
export const SIIRTYMA = { alku: 1880, loppu: 1920 }
