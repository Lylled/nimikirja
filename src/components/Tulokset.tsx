import {
  KATEGORIAT,
  type GeneroituNimi,
  type Kategoria,
  type Tulos,
} from '../lib/generator'
import type { GeneroituSukunimi } from '../lib/sukunimet'

/** Nimen osa, jonka tiedot avataan: etunimi tai suku- / isännimi. */
export type NimenOsa = 'etu' | 'suku'

/** Generoidut nimet kategorioittain. Nimen klikkaus avaa sen tiedot. */
export function Tulokset({
  tulos,
  sukunimet,
  kuvaukset,
  onValitse,
}: {
  tulos: Tulos
  sukunimet: ReadonlyMap<string, GeneroituSukunimi>
  kuvaukset: Record<Kategoria, string>
  onValitse: (nimi: GeneroituNimi, osa: NimenOsa) => void
}) {
  return (
    <section className="tulokset" aria-live="polite" aria-label="Nimet">
      {KATEGORIAT.map(({ avain, otsikko }) => (
        <div key={avain} className="kategoria">
          <h2>{otsikko}</h2>
          <p className="ohje">{kuvaukset[avain]}</p>
          {tulos[avain].length === 0 && (
            <p className="tyhja">Ei nimiä valituilla rajauksilla.</p>
          )}
          <ul>
            {tulos[avain].map((n) => (
              <NimiRivi
                key={n.nimi}
                nimi={n}
                suku={sukunimet.get(n.nimi)}
                onValitse={onValitse}
              />
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}

function NimiRivi({
  nimi,
  suku,
  onValitse,
}: {
  nimi: GeneroituNimi
  suku?: GeneroituSukunimi
  onValitse: (nimi: GeneroituNimi, osa: NimenOsa) => void
}) {
  const sukuosa = [suku?.isannimi, suku?.sukunimi].filter(Boolean).join(' ')
  const kirjattu = suku?.kirjattuIsannimi
    ? `${nimi.kirjattu ?? nimi.nimi} ${suku.kirjattuIsannimi}`
    : nimi.kirjattu

  return (
    <li>
      <span className="kokonimi">
        <button
          type="button"
          className="nimi"
          aria-haspopup="dialog"
          onClick={() => onValitse(nimi, 'etu')}
        >
          {nimi.nimi}
        </button>
        {sukuosa && (
          <button
            type="button"
            className="nimi"
            aria-haspopup="dialog"
            onClick={() => onValitse(nimi, 'suku')}
          >
            {sukuosa}
          </button>
        )}
      </span>
      {kirjattu && (
        <span className="kirjattu" title="Kirkonkirjoihin kirjattu muoto">
          ({kirjattu})
        </span>
      )}
    </li>
  )
}
