import {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import './App.css'
import { Monivalinta } from './components/Monivalinta'
import { Radiovalinta } from './components/Radiovalinta'
import { SukunimiInfo } from './components/SukunimiInfo'
import { Tulokset, type NimenOsa } from './components/Tulokset'
import { VuosiKentta } from './components/VuosiKentta'
import {
  OSIOJARJESTYS,
  OSIOT,
  PERINNEJARJESTYS,
  PERINTEET,
  valitseAineisto,
  type Osio,
  type Perinne,
} from './lib/aineistot'
import { ALUEET, type Alue } from './lib/alueet'
import {
  generoi,
  kaytetytAlkukirjaimet,
  type GeneroituNimi,
  type Sukupuoli,
} from './lib/generator'
import { uusiSiemen } from './lib/random'
import { repoTiedosto } from './lib/repo'
import { TYYLIT } from './lib/tyylit'
import { kirjoitaAsetukset, lueAsetukset } from './lib/url'
import { useSukunimet } from './useSukunimet'

// Nimikortit, sukunimet ja menetelmäsivu tuovat mukanaan suurimmat
// aineistot, joten ne ladataan vasta, kun niitä tarvitaan.
const NimiKortti = lazy(() =>
  import('./components/NimiKortti').then((m) => ({ default: m.NimiKortti })),
)
const SukunimiKortti = lazy(() =>
  import('./components/SukunimiKortti').then((m) => ({
    default: m.SukunimiKortti,
  })),
)
const Menetelmat = lazy(() => import('./components/Menetelmat'))

/** Metodologiasivu avautuu osoitteesta #menetelmat. */
const MENETELMAT = '#menetelmat'

/** Osoitetta päivitetään vasta, kun asetukset ovat hetken paikallaan. */
const OSOITTEEN_VIIVE = 200

const SUKUPUOLET: { arvo: Sukupuoli; nimi: string }[] = [
  { arvo: 'nainen', nimi: 'Nainen' },
  { arvo: 'mies', nimi: 'Mies' },
]

const PERINNEVALINNAT = PERINNEJARJESTYS.map((arvo) => ({
  arvo,
  nimi: PERINTEET[arvo].nimi,
}))

const ALKUASETUKSET = lueAsetukset(
  window.location.search,
  { osio: 'tilastot', sukupuoli: 'nainen' },
  OSIOT,
)

function App() {
  const [osio, setOsio] = useState(ALKUASETUKSET.osio)
  // Kummallakin osiolla on oma vuotensa, joka säilyy välilehteä vaihdettaessa.
  const [vuodetOsioittain, setVuodet] = useState<Record<Osio, number>>({
    tilastot: OSIOT.tilastot.oletusvuosi,
    historia: OSIOT.historia.oletusvuosi,
    [ALKUASETUKSET.osio]: ALKUASETUKSET.vuosi,
  })
  const [perinne, setPerinne] = useState(ALKUASETUKSET.perinne)
  const [sukupuoli, setSukupuoli] = useState(ALKUASETUKSET.sukupuoli)
  const [alkukirjaimet, setAlkukirjaimet] = useState(
    ALKUASETUKSET.alkukirjaimet,
  )
  const [tyylit, setTyylit] = useState(ALKUASETUKSET.tyylit)
  const [sukunimi, setSukunimi] = useState(ALKUASETUKSET.sukunimi)
  const [alue, setAlue] = useState(ALKUASETUKSET.alue)
  const [siemen, setSiemen] = useState(uusiSiemen)
  const [valittu, setValittu] = useState<{
    nimi: GeneroituNimi
    osa: NimenOsa
  } | null>(null)
  const ankkuri = useAnkkuri()
  const valilehdet = useRef<Partial<Record<Osio, HTMLButtonElement | null>>>({})

  const tiedot = OSIOT[osio]
  const vuosi = vuodetOsioittain[osio]
  const perinteenTiedot = PERINTEET[perinne]
  const aineisto = useMemo(
    () => valitseAineisto(osio, perinne),
    [osio, perinne],
  )
  const { data, luokittelu } = aineisto
  const kirjaimet = useMemo(() => kaytetytAlkukirjaimet(data), [data])
  const sukunimialue = perinteenTiedot.alue ?? alue

  const tulos = useMemo(
    () =>
      generoi(
        {
          vuosi,
          sukupuoli,
          siemen,
          alkukirjaimet,
          tyylit,
          rajat: luokittelu.rajat,
        },
        data,
      ),
    [data, luokittelu, vuosi, sukupuoli, siemen, alkukirjaimet, tyylit],
  )

  const sukunimet = useSukunimet({
    kaytossa: sukunimi,
    tulos,
    data,
    rajat: luokittelu.rajat,
    vuosi,
    siemen,
    alue: sukunimialue,
    muoto: tiedot.nimimuoto,
    ruotsiksi: perinteenTiedot.ruotsiksi ?? false,
  })

  // Asetukset näkyvät osoitteessa, jotta haun voi jakaa linkkinä.
  useEffect(() => {
    const ajastin = setTimeout(() => {
      const haku = kirjoitaAsetukset({
        osio,
        perinne,
        vuosi,
        sukupuoli,
        alkukirjaimet,
        tyylit,
        sukunimi,
        alue,
      })
      window.history.replaceState(null, '', haku + window.location.hash)
    }, OSOITTEEN_VIIVE)
    return () => clearTimeout(ajastin)
  }, [osio, perinne, vuosi, sukupuoli, alkukirjaimet, tyylit, sukunimi, alue])

  // Pidetään vain kirjaimet, joilla uudessa aineistossa on nimiä.
  const rajaaKirjaimet = (uusiOsio: Osio, uusiPerinne: Perinne) => {
    const sallitut = kaytetytAlkukirjaimet(
      valitseAineisto(uusiOsio, uusiPerinne).data,
    )
    setAlkukirjaimet((valitut) => valitut.filter((k) => sallitut.includes(k)))
  }

  const vaihdaOsio = (uusi: Osio) => {
    setOsio(uusi)
    rajaaKirjaimet(uusi, perinne)
    setTyylit((valitut) =>
      valitut.filter((t) => OSIOT[uusi].tyylit.includes(t)),
    )
  }

  const vaihdaPerinne = (uusi: Perinne) => {
    setPerinne(uusi)
    rajaaKirjaimet(osio, uusi)
  }

  const valilehtiNappain = (e: KeyboardEvent) => {
    const i = OSIOJARJESTYS.indexOf(osio)
    const n = OSIOJARJESTYS.length
    const seuraava = {
      ArrowRight: OSIOJARJESTYS[(i + 1) % n],
      ArrowLeft: OSIOJARJESTYS[(i - 1 + n) % n],
      Home: OSIOJARJESTYS[0],
      End: OSIOJARJESTYS[n - 1],
    }[e.key]
    if (!seuraava) return
    e.preventDefault()
    vaihdaOsio(seuraava)
    valilehdet.current[seuraava]?.focus()
  }

  if (ankkuri === MENETELMAT) {
    return (
      <main className="app">
        <Suspense fallback={null}>
          <Menetelmat />
        </Suspense>
      </main>
    )
  }

  const valitunSuku = valittu && sukunimet.get(valittu.nimi.nimi)

  return (
    <main className="app">
      <header>
        <h1>Nimikirja</h1>
        <p className="lead">
          Aikakauteen sopivia suomalaisia nimiä luoviin projekteihin.
        </p>
      </header>

      <div
        className="valilehdet"
        role="tablist"
        aria-label="Aineisto"
        onKeyDown={valilehtiNappain}
      >
        {OSIOJARJESTYS.map((o) => (
          <button
            key={o}
            ref={(el) => {
              valilehdet.current[o] = el
            }}
            type="button"
            role="tab"
            id={`valilehti-${o}`}
            aria-selected={osio === o}
            aria-controls="osio"
            tabIndex={osio === o ? 0 : -1}
            onClick={() => vaihdaOsio(o)}
          >
            {OSIOT[o].otsikko}
            <span className="vuosivali">
              {OSIOT[o].min}–{OSIOT[o].max}
            </span>
          </button>
        ))}
      </div>

      <div id="osio" role="tabpanel" aria-labelledby={`valilehti-${osio}`}>
        {aineisto.huomio && (
          <p className="huomio">
            <strong>{aineisto.huomio.otsikko}</strong> {aineisto.huomio.teksti}
          </p>
        )}

        <form className="haku" onSubmit={(e) => e.preventDefault()}>
          <VuosiKentta
            key={osio}
            min={tiedot.min}
            max={tiedot.max}
            vuosi={vuosi}
            onChange={(v) => setVuodet((vanhat) => ({ ...vanhat, [osio]: v }))}
          />

          <Radiovalinta
            otsikko="Sukupuoli"
            nimi="sukupuoli"
            vaihtoehdot={SUKUPUOLET}
            valittu={sukupuoli}
            onChange={setSukupuoli}
          />

          <Radiovalinta
            otsikko="Nimiperinne"
            nimi="perinne"
            vaihtoehdot={PERINNEVALINNAT}
            valittu={perinne}
            onChange={vaihdaPerinne}
          />

          <fieldset className="kentta sukunimet">
            <legend>Sukunimi</legend>
            <label className="valinta">
              <input
                type="checkbox"
                checked={sukunimi}
                onChange={(e) => setSukunimi(e.target.checked)}
              />
              Näytä sukunimi
            </label>
            {sukunimi && (
              <div className="sukunimiasetukset">
                <label className="alue">
                  Alue{' '}
                  <select
                    value={sukunimialue}
                    disabled={perinteenTiedot.alue !== undefined}
                    aria-describedby="alue-ohje"
                    onChange={(e) => setAlue(e.target.value as Alue)}
                  >
                    {ALUEET.map(({ arvo, nimi }) => (
                      <option key={arvo} value={arvo}>
                        {nimi}
                      </option>
                    ))}
                  </select>
                </label>
                <p id="alue-ohje" className="ohje">
                  {perinteenTiedot.alue
                    ? 'Alue määräytyy valitun nimiperinteen mukaan.'
                    : 'Sukunimet ovat alueelle tyypillisiä; aluejako on arvio.'}
                </p>
                <SukunimiInfo />
              </div>
            )}
          </fieldset>

          <Monivalinta
            otsikko="Tyyli"
            ryhma="Tyylit"
            kaikki="Kaikki tyylit"
            vaihtoehdot={TYYLIT.filter((t) => tiedot.tyylit.includes(t.avain))}
            valitut={tyylit}
            onChange={setTyylit}
          />

          <Monivalinta
            otsikko="Alkukirjain"
            ryhma="Alkukirjaimet"
            kaikki="Kaikki kirjaimet"
            vaihtoehdot={kirjaimet.map((k) => ({ avain: k, nimi: k }))}
            valitut={alkukirjaimet}
            onChange={setAlkukirjaimet}
          />

          <button
            type="button"
            className="generoi"
            onClick={() => setSiemen(uusiSiemen())}
          >
            Generoi uudelleen
          </button>
        </form>

        <p className="ohje vihje">
          Valitse etu- tai sukunimi nähdäksesi sen tiedot.
        </p>

        <Tulokset
          tulos={tulos}
          sukunimet={sukunimet}
          kuvaukset={luokittelu.kuvaukset}
          onValitse={(nimi, osa) => setValittu({ nimi, osa })}
        />

        <Suspense fallback={null}>
          {valittu?.osa === 'etu' && (
            <NimiKortti
              key={valittu.nimi.nimi}
              {...valittu.nimi}
              arvio={
                aineisto.arvionOtsikko
                  ? {
                      otsikko: aineisto.arvionOtsikko,
                      data,
                      rajat: luokittelu.rajat,
                    }
                  : undefined
              }
              onClose={() => setValittu(null)}
            />
          )}
          {valittu?.osa === 'suku' && valitunSuku && (
            <SukunimiKortti
              key={`suku-${valittu.nimi.nimi}`}
              suku={valitunSuku}
              sukupuoli={valittu.nimi.sukupuoli}
              onClose={() => setValittu(null)}
            />
          )}
        </Suspense>

        <footer>
          <p>
            {aineisto.lahde}
            {aineisto.lahdetiedosto && (
              <>
                {' '}
                <a href={repoTiedosto(aineisto.lahdetiedosto)}>Lähdeluettelo</a>
              </>
            )}
          </p>
          <p>
            <a href={MENETELMAT}>Menetelmät ja lähteet</a>
          </p>
        </footer>
      </div>
    </main>
  )
}

/** Osoitteen ankkuri (#...), joka päivittyy ankkurin vaihtuessa. */
function useAnkkuri() {
  const [ankkuri, setAnkkuri] = useState(window.location.hash)
  useEffect(() => {
    const vaihtui = () => {
      setAnkkuri(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', vaihtui)
    return () => window.removeEventListener('hashchange', vaihtui)
  }, [])
  return ankkuri
}

export default App
