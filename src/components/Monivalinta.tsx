/**
 * Avattava valikko, josta voi valita useita vaihtoehtoja. Tyhjä valinta
 * tarkoittaa kaikkia. Valitut pidetään vaihtoehtojen järjestyksessä.
 */
export function Monivalinta<T extends string>({
  otsikko,
  ryhma,
  kaikki,
  vaihtoehdot,
  valitut,
  onChange,
}: {
  otsikko: string
  ryhma: string
  kaikki: string
  vaihtoehdot: readonly { avain: T; nimi: string; kuvaus?: string }[]
  valitut: readonly T[]
  onChange: (valitut: T[]) => void
}) {
  const vaihda = (avain: T) =>
    onChange(
      vaihtoehdot
        .map((v) => v.avain)
        .filter((a) => (a === avain) !== valitut.includes(a)),
    )
  const nimi = (avain: T) => vaihtoehdot.find((v) => v.avain === avain)?.nimi
  const kuvaukset = vaihtoehdot.filter((v) => v.kuvaus)

  return (
    <details className="kentta monivalinta">
      <summary>
        {otsikko}:{' '}
        <span className="valittu">
          {valitut.length > 0 ? valitut.map(nimi).join(', ') : 'kaikki'}
        </span>
      </summary>
      <div className="vaihtoehdot" role="group" aria-label={ryhma}>
        {vaihtoehdot.map((v) => (
          <button
            key={v.avain}
            type="button"
            className="vaihtoehto"
            aria-pressed={valitut.includes(v.avain)}
            onClick={() => vaihda(v.avain)}
          >
            {v.nimi}
          </button>
        ))}
        <button
          type="button"
          className="tyhjenna"
          disabled={valitut.length === 0}
          onClick={() => onChange([])}
        >
          {kaikki}
        </button>
      </div>
      {kuvaukset.length > 0 && (
        <dl className="kuvaukset">
          {kuvaukset.map((v) => (
            <div key={v.avain}>
              <dt>{v.nimi}</dt>
              <dd>{v.kuvaus}</dd>
            </div>
          ))}
        </dl>
      )}
    </details>
  )
}
