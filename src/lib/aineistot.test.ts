import { describe, expect, it } from 'vitest'
import { OSIOT, PERINTEET, valitseAineisto } from './aineistot'
import { OSIOJARJESTYS, PERINNEJARJESTYS } from './asetukset'
import {
  HISTORIADATA,
  HISTORIARAJAT,
  OLETUSDATA,
  OLETUSRAJAT,
  PERINNEDATA,
  kaytetytAlkukirjaimet,
} from './generator'

describe('OSIOT', () => {
  it('vuodet tulevat aineistosta', () => {
    expect(OSIOT.tilastot).toMatchObject({ min: 1900, max: 2026 })
    expect(OSIOT.historia).toMatchObject({ min: 1700, max: 1899 })
  })

  it('oletusvuosi on osion vuosien sisällä', () => {
    for (const osio of OSIOJARJESTYS) {
      const { min, max, oletusvuosi } = OSIOT[osio]
      expect(oletusvuosi).toBeGreaterThanOrEqual(min)
      expect(oletusvuosi).toBeLessThanOrEqual(max)
    }
  })

  it('sallii kaikkien perinteiden alkukirjaimet, aakkosjärjestyksessä', () => {
    for (const osio of OSIOJARJESTYS) {
      const { kirjaimet } = OSIOT[osio]
      for (const perinne of PERINNEJARJESTYS) {
        const { data } = valitseAineisto(osio, perinne)
        for (const k of kaytetytAlkukirjaimet(data)) {
          expect(kirjaimet).toContain(k)
        }
      }
      expect([...kirjaimet].sort((a, b) => a.localeCompare(b, 'fi'))).toEqual(
        kirjaimet,
      )
    }
  })

  it('säätyläistyyli on vain historiallisilla nimillä', () => {
    expect(OSIOT.tilastot.tyylit).not.toContain('saatylainen')
    expect(OSIOT.historia.tyylit).toContain('saatylainen')
  })

  it('tilastojen kuvaukset johdetaan rajoista', () => {
    const { kuvaukset } = OSIOT.tilastot.luokittelu
    expect(kuvaukset.hyvinYleinen).toContain(String(OLETUSRAJAT.hyvinYleinen))
    expect(kuvaukset.yleinen).toBe(
      `Sijat ${OLETUSRAJAT.hyvinYleinen + 1}–${OLETUSRAJAT.yleinen}`,
    )
  })

  it('moderneilla nimillä on aina sukunimi, historiassa muoto vaihtelee', () => {
    expect(OSIOT.tilastot.nimimuoto).toBe('suku')
    expect(OSIOT.historia.nimimuoto).toBe('auto')
  })
})

describe('PERINTEET', () => {
  it('perinne määrää sukunimien alueen', () => {
    expect(PERINTEET.kaikki.alue).toBeUndefined()
    expect(PERINTEET.suomenruotsalainen.alue).toBe('rannikko')
    expect(PERINTEET.ortodoksinen.alue).toBe('karjala')
  })

  it('vain suomenruotsalaisilla isännimi on ruotsiksi', () => {
    expect(PERINTEET.suomenruotsalainen.ruotsiksi).toBe(true)
    expect(PERINTEET.ortodoksinen.ruotsiksi).toBeFalsy()
    expect(PERINTEET.kaikki.ruotsiksi).toBeFalsy()
  })

  it('jokaisella arvioidulla perinteellä on huomautus ja lähdeluettelo', () => {
    for (const perinne of PERINNEJARJESTYS.filter((p) => p !== 'kaikki')) {
      expect(PERINTEET[perinne].huomio).toBeDefined()
      expect(PERINTEET[perinne].lahdetiedosto).toMatch(/^data\/traditions\//)
    }
  })
})

describe('valitseAineisto', () => {
  it('tilastot koko Suomesta: DVV:n data, ei arviota eikä huomautusta', () => {
    const a = valitseAineisto('tilastot', 'kaikki')
    expect(a.data).toBe(OLETUSDATA)
    expect(a.luokittelu.rajat).toBe(OLETUSRAJAT)
    expect(a.huomio).toBeUndefined()
    expect(a.arvionOtsikko).toBeUndefined()
    expect(a.lahde).toBe(OSIOT.tilastot.lahde)
    expect(a.lahdetiedosto).toBeUndefined()
  })

  it('historia koko Suomesta: arvio ja osion oma huomautus', () => {
    const a = valitseAineisto('historia', 'kaikki')
    expect(a.data).toBe(HISTORIADATA)
    expect(a.luokittelu.rajat).toBe(HISTORIARAJAT)
    expect(a.huomio).toBe(OSIOT.historia.huomio)
    expect(a.arvionOtsikko).toBe('Arvioitu yleisyys 1700–1899')
  })

  it('perinne tilastojen välilehdellä: arvio, perinteen huomautus ja lähde', () => {
    const a = valitseAineisto('tilastot', 'ortodoksinen')
    expect(a.luokittelu.rajat).toBe(HISTORIARAJAT)
    expect(a.huomio).toBe(PERINTEET.ortodoksinen.huomio)
    expect(a.lahde).toBe(PERINTEET.ortodoksinen.lahde)
    expect(a.lahdetiedosto).toBe(PERINTEET.ortodoksinen.lahdetiedosto)
    expect(a.arvionOtsikko).toBe(
      'Arvioitu yleisyys 1900–2026, ortodoksinen nimiperinne',
    )
  })

  it('perinteen aineisto rajataan välilehden vuosiin', () => {
    for (const osio of OSIOJARJESTYS) {
      const { data } = valitseAineisto(osio, 'suomenruotsalainen')
      expect(data.jaksot.length).toBeGreaterThan(0)
      expect(data.jaksot.length).toBeLessThan(
        PERINNEDATA.suomenruotsalainen.jaksot.length,
      )
      for (const j of data.jaksot) {
        expect(j.alku).toBeGreaterThanOrEqual(OSIOT[osio].min)
        expect(j.loppu).toBeLessThanOrEqual(OSIOT[osio].max)
      }
    }
  })

  it('historian huomautus väistyy perinteen huomautuksen tieltä', () => {
    expect(valitseAineisto('historia', 'suomenruotsalainen').huomio).toBe(
      PERINTEET.suomenruotsalainen.huomio,
    )
  })
})
