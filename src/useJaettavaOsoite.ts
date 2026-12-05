import { useEffect } from 'react'

/** Osoitetta päivitetään vasta, kun asetukset ovat hetken paikallaan. */
export const OSOITTEEN_VIIVE = 200

/**
 * Pitää osoitteen kyselyosan ajan tasalla, jotta haun voi jakaa linkkinä.
 *
 * Kirjoitus odottaa hetken, jotta liukusäädin ei kirjoita selainhistoriaa
 * jokaisella liikkeellä (Safari estää liian tiheät kirjoitukset). Odottava
 * kirjoitus tehdään heti, jos sivu suljetaan tai ladataan uudelleen, tai jos
 * käyttäjä klikkaa jotakin, esimerkiksi linkkiä, joka vaihtaa ankkuria.
 */
export function useJaettavaOsoite(haku: string, viive = OSOITTEEN_VIIVE) {
  useEffect(() => {
    let odottaa = true
    const kirjoita = () => {
      if (!odottaa) return
      odottaa = false
      window.history.replaceState(null, '', haku + window.location.hash)
    }
    const ajastin = setTimeout(kirjoita, viive)
    window.addEventListener('pagehide', kirjoita)
    // Kaappausvaiheessa kirjoitus ehtii ennen kuin linkki vaihtaa sivua.
    document.addEventListener('click', kirjoita, true)
    return () => {
      clearTimeout(ajastin)
      window.removeEventListener('pagehide', kirjoita)
      document.removeEventListener('click', kirjoita, true)
    }
  }, [haku, viive])
}
