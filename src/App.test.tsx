// @vitest-environment jsdom
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import { OSOITTEEN_VIIVE } from './useJaettavaOsoite'

const nimet = () =>
  within(screen.getByRole('region', { name: 'Nimet' }))
    .getAllByRole('button')
    .map((b) => b.textContent)

const odotaOsoite = () =>
  act(() => new Promise((r) => setTimeout(r, OSOITTEEN_VIIVE + 50)))

describe('App', () => {
  it('näyttää nimet kolmessa kategoriassa', () => {
    render(<App />)
    const tulokset = screen.getByRole('region', { name: 'Nimet' })
    expect(within(tulokset).getAllByRole('heading')).toHaveLength(3)
    expect(nimet().length).toBeGreaterThan(0)
  })

  it('kirjoittaa asetukset jaettavaan osoitteeseen', async () => {
    render(<App />)
    await userEvent.click(screen.getByLabelText('Mies'))
    await odotaOsoite()
    expect(window.location.search).toContain('sukupuoli=mies')
    expect(window.location.search).toContain('vuosi=1925')
  })

  it('lukee asetukset osoitteesta', () => {
    window.history.replaceState(
      null,
      '',
      '/?osio=historia&vuosi=1785&kirjaimet=A',
    )
    render(<App />)
    expect(
      screen
        .getByRole('tab', { name: /Historialliset nimet/ })
        .getAttribute('aria-selected'),
    ).toBe('true')
    expect(
      (screen.getByLabelText('Syntymävuosi') as HTMLInputElement).value,
    ).toBe('1785')
    for (const nimi of nimet()) expect(nimi?.[0]).toBe('A')
  })

  it('välilehdet vaihtuvat nuolinäppäimillä ja säilyttävät omat vuotensa', async () => {
    render(<App />)
    screen.getByRole('tab', { name: /Modernit nimet/ }).focus()
    await userEvent.keyboard('{ArrowRight}')
    const historia = screen.getByRole('tab', { name: /Historialliset nimet/ })
    expect(historia.getAttribute('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(historia)
    expect(
      (screen.getByLabelText('Syntymävuosi') as HTMLInputElement).value,
    ).toBe('1850')
    expect(
      screen.getByText('Nimet ovat arvioita, eivät tilastotietoa.'),
    ).toBeTruthy()
    await userEvent.keyboard('{ArrowLeft}')
    expect(
      (screen.getByLabelText('Syntymävuosi') as HTMLInputElement).value,
    ).toBe('1925')
  })

  it('nimiperinne näyttää huomautuksen ja lukitsee sukunimien alueen', async () => {
    render(<App />)
    await userEvent.click(screen.getByLabelText('Ortodoksinen'))
    expect(
      screen.getByText(
        'Ortodoksiset nimet ovat arvioita, eivät tilastotietoa.',
      ),
    ).toBeTruthy()
    await userEvent.click(screen.getByLabelText('Näytä sukunimi'))
    const alue = screen.getByRole('combobox') as HTMLSelectElement
    expect(alue.value).toBe('karjala')
    expect(alue.disabled).toBe(true)
    expect(screen.getByRole('link', { name: 'Lähdeluettelo' })).toBeTruthy()
  })

  it('näyttää sukunimet, kun ne otetaan käyttöön', async () => {
    render(<App />)
    const ennen = nimet().length
    await userEvent.click(screen.getByLabelText('Näytä sukunimi'))
    // Jokaiselle etunimelle tulee oma sukunimipainike.
    await waitFor(() => expect(nimet().length).toBe(ennen * 2))
  })

  it('alkukirjainrajaus jättää vain valitun kirjaimen nimet', async () => {
    render(<App />)
    await userEvent.click(screen.getByText(/Alkukirjain:/))
    await userEvent.click(
      within(screen.getByRole('group', { name: 'Alkukirjaimet' })).getByRole(
        'button',
        { name: 'E' },
      ),
    )
    for (const nimi of nimet()) expect(nimi?.[0]).toBe('E')
  })

  it('generoi uudelleen vaihtaa nimet', async () => {
    render(<App />)
    const ennen = nimet().join()
    // Sama arvonta voi osua kohdalleen, joten yritetään muutaman kerran.
    for (let i = 0; i < 5 && nimet().join() === ennen; i++) {
      await userEvent.click(
        screen.getByRole('button', { name: 'Generoi uudelleen' }),
      )
    }
    expect(nimet().join()).not.toBe(ennen)
  })

  it('nimen klikkaus avaa nimikortin', async () => {
    render(<App />)
    const [eka] = nimet()
    await userEvent.click(
      within(screen.getByRole('region', { name: 'Nimet' })).getAllByRole(
        'button',
      )[0],
    )
    expect(await screen.findByRole('dialog', { name: eka! })).toBeTruthy()
  })

  it('menetelmäsivu avautuu ankkurista', async () => {
    window.history.replaceState(null, '', '/#menetelmat')
    render(<App />)
    expect(
      await screen.findByRole('heading', { name: 'Menetelmät ja lähteet' }),
    ).toBeTruthy()
  })
})
