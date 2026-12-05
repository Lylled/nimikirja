import { useState } from 'react'
import { vuosiValilla } from '../lib/asetukset'

/** Syntymävuoden valinta liukusäätimellä tai kirjoittamalla. */
export function VuosiKentta({
  min,
  max,
  vuosi,
  onChange,
}: {
  min: number
  max: number
  vuosi: number
  onChange: (vuosi: number) => void
}) {
  const [teksti, setTeksti] = useState(String(vuosi))

  const vaihda = (uusi: string) => {
    setTeksti(uusi)
    const luku = Number(uusi)
    if (vuosiValilla(luku, { min, max })) onChange(luku)
  }
  const virheellinen = String(vuosi) !== teksti

  return (
    <div className="kentta">
      <label htmlFor="vuosi">Syntymävuosi</label>
      <div className="vuosi">
        <input
          type="range"
          min={min}
          max={max}
          value={vuosi}
          aria-label="Syntymävuosi liukusäätimellä"
          onChange={(e) => vaihda(e.target.value)}
        />
        <input
          id="vuosi"
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={teksti}
          aria-invalid={virheellinen}
          aria-describedby="vuosi-ohje"
          onChange={(e) => vaihda(e.target.value)}
          onBlur={() => setTeksti(String(vuosi))}
        />
      </div>
      <p id="vuosi-ohje" className="ohje" aria-live="polite">
        {virheellinen && `Anna vuosi väliltä ${min}–${max}.`}
      </p>
    </div>
  )
}
