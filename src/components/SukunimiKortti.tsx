import { KorttiDialogi } from './KorttiDialogi'
import { ALUEET } from '../lib/alueet'
import type { Sukupuoli } from '../lib/generator'
import { SUKUNIMI, TYYPIT, type GeneroituSukunimi } from '../lib/sukunimet'

/** Sukunimen tai isännimen ja talonnimen tiedot. */
export function SukunimiKortti({
  suku,
  sukupuoli,
  onClose,
}: {
  suku: GeneroituSukunimi
  sukupuoli: Sukupuoli
  onClose: () => void
}) {
  const tieto = suku.sukunimi ? SUKUNIMI.get(suku.sukunimi) : undefined
  const alueet = tieto?.alueet
    .map((a) => ALUEET.find((x) => x.arvo === a)?.nimi)
    .join(', ')

  return (
    <KorttiDialogi
      otsikko={[suku.isannimi, suku.sukunimi].filter(Boolean).join(' ')}
      kirjattu={suku.kirjattuIsannimi}
      onClose={onClose}
    >
      {suku.isannimi && (
        <section>
          <h3>Isännimi</h3>
          <p>
            <strong>{suku.isannimi}</strong> kertoo, kenen
            {sukupuoli === 'mies' ? ' poika' : ' tytär'} hahmo on. Isännimi ei
            periytynyt, vaan jokainen sai sen oman isänsä mukaan.
            {suku.kirjattuIsannimi &&
              ` Kirkonkirjoihin se kirjattiin ruotsiksi muodossa ${suku.kirjattuIsannimi}.`}
          </p>
        </section>
      )}
      {tieto && (
        <section>
          <h3>{suku.muoto === 'suku' ? 'Sukunimi' : 'Talonnimi'}</h3>
          <ul className="tunnisteet">
            <li>{TYYPIT[tieto.tyyppi]}</li>
          </ul>
          {suku.muoto !== 'suku' && (
            <p>
              Talon nimi, jolla hahmo tunnettiin kylässä. Talosta toiseen
              muuttaessa myös talonnimi vaihtui.
            </p>
          )}
          <p>{tieto.kuvaus}</p>
          <p className="ohje">
            Tyypillinen alue: {alueet}. Nykyisin noin{' '}
            {tieto.kantajia.toLocaleString('fi')} kantajaa sukunimenä (DVV).
          </p>
        </section>
      )}
    </KorttiDialogi>
  )
}
