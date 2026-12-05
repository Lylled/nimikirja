import { useEffect, useRef, type ReactNode } from 'react'

const HUOMAUTUS = (
  <p className="ohje huomautus">
    Kuvaukset on kirjoitettu tekoälyn avustamana ja voivat sisältää virheitä.
    Tarkista tärkeät tiedot.
  </p>
)

/** Modaalinen kortti, joka sulkeutuu Escillä, ×-painikkeella tai taustasta. */
export function KorttiDialogi({
  otsikko,
  kirjattu,
  onClose,
  children,
}: {
  otsikko: string
  kirjattu?: string
  onClose: () => void
  children: ReactNode
}) {
  const dialogi = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialogi.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialogi}
      className="nimikortti"
      aria-labelledby="nimikortti-otsikko"
      onClose={onClose}
      onClick={(e) => {
        // Klikkaus taustalle sulkee kortin.
        if (e.target === e.currentTarget) dialogi.current?.close()
      }}
    >
      <div className="sisalto">
        <header>
          <h2 id="nimikortti-otsikko">
            {otsikko}
            {kirjattu && <span className="kirjattu"> ({kirjattu})</span>}
          </h2>
          <button
            type="button"
            className="sulje"
            aria-label="Sulje"
            onClick={() => dialogi.current?.close()}
          >
            ×
          </button>
        </header>
        {children}
        {HUOMAUTUS}
      </div>
    </dialog>
  )
}
