import { SIIRTYMA } from '../lib/alueet'
import { repoTiedosto } from '../lib/repo'

/** Taustatietoa siitä, miksi hahmolla on isännimi, talonnimi tai sukunimi. */
export function SukunimiInfo() {
  return (
    <details className="infolaatikko">
      <summary>Miten sukunimet muotoutuivat?</summary>
      <ul>
        <li>
          <strong>Itä-Suomessa</strong> (Savo, Karjala) perinnöllisiä sukunimiä
          käytettiin jo 1500-luvulla. Ne päättyivät usein -nen-päätteeseen,
          esimerkiksi Korhonen ja Hyvönen.
        </li>
        <li>
          <strong>Länsi-Suomessa ja Pohjanmaalla</strong> ihminen tunnettiin
          isännimestä ja talon nimestä. <em>Matti Juhonpoika Mäkelä</em> oli
          Juhon poika Mäkelän talosta, ja talosta toiseen muuttaessa myös
          talonnimi vaihtui. Kirkonkirjoihin isännimi kirjattiin ruotsiksi:{' '}
          <em>Matts Johansson</em>.
        </li>
        <li>
          <strong>Ruotsinkielisellä rannikolla</strong> isännimet kuten
          Johansson ja Eriksdotter vakiintuivat vähitellen sukunimiksi.
        </li>
        <li>
          <strong>Säätyläisillä, papeilla ja porvareilla</strong> oli sukunimi
          jo varhain, usein latinalainen tai ruotsalainen (Castrén, Lagus).
          Sotilaat saivat lyhyitä sotilasnimiä (Rask, Frisk).
        </li>
        <li>
          <strong>1800-luvun lopulla</strong> talonnimet alkoivat vakiintua
          sukunimiksi myös lännessä. Vuodesta 1875 alkaen ja erityisesti vuosina
          1906 ja 1935 kymmenet tuhannet suomalaistivat ruotsalaisen nimensä.
          Moni nykyään yleinen nimi, kuten Virtanen tai Laine, on syntynyt
          silloin.
        </li>
        <li>
          <strong>Sukunimilaki 1920</strong> velvoitti jokaisen ottamaan
          sukunimen.
        </li>
      </ul>
      <p className="ohje">
        Generaattori valitsee nimimuodon alueen ja syntymävuoden mukaan.
        Siirtymäaikana {SIIRTYMA.alku}–{SIIRTYMA.loppu - 1} sukunimi yleistyy
        vähitellen. Rajat ovat yleistyksiä.{' '}
        <a href={`${repoTiedosto('docs/data-sources.md')}#sukunimet`}>
          Lähteet
        </a>
      </p>
    </details>
  )
}
