/** Kenttäryhmä, josta valitaan yksi vaihtoehto. */
export function Radiovalinta<T extends string>({
  otsikko,
  nimi,
  vaihtoehdot,
  valittu,
  onChange,
}: {
  otsikko: string
  /** Radiopainikkeiden name-attribuutti. */
  nimi: string
  vaihtoehdot: readonly { arvo: T; nimi: string }[]
  valittu: T
  onChange: (arvo: T) => void
}) {
  return (
    <fieldset className="kentta">
      <legend>{otsikko}</legend>
      <div className="valinnat">
        {vaihtoehdot.map((v) => (
          <label key={v.arvo} className="valinta">
            <input
              type="radio"
              name={nimi}
              value={v.arvo}
              checked={valittu === v.arvo}
              onChange={() => onChange(v.arvo)}
            />
            {v.nimi}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
