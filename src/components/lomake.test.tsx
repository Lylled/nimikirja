// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Monivalinta } from './Monivalinta'
import { Radiovalinta } from './Radiovalinta'
import { VuosiKentta } from './VuosiKentta'

describe('Radiovalinta', () => {
  const vaihtoehdot = [
    { arvo: 'a', nimi: 'Ensimmäinen' },
    { arvo: 'b', nimi: 'Toinen' },
  ] as const

  it('näyttää valinnan ja ilmoittaa uudesta', async () => {
    const onChange = vi.fn()
    render(
      <Radiovalinta
        otsikko="Ryhmä"
        nimi="ryhma"
        vaihtoehdot={vaihtoehdot}
        valittu="a"
        onChange={onChange}
      />,
    )
    expect(screen.getByRole('group', { name: 'Ryhmä' })).toBeTruthy()
    expect(
      (screen.getByLabelText('Ensimmäinen') as HTMLInputElement).checked,
    ).toBe(true)
    await userEvent.click(screen.getByLabelText('Toinen'))
    expect(onChange).toHaveBeenCalledWith('b')
  })
})

describe('Monivalinta', () => {
  const vaihtoehdot = [
    { avain: 'a', nimi: 'A' },
    { avain: 'b', nimi: 'B', kuvaus: 'Toinen kirjain' },
    { avain: 'c', nimi: 'C' },
  ] as const

  const renderoi = (valitut: string[], onChange = vi.fn()) => {
    render(
      <Monivalinta
        otsikko="Kirjain"
        ryhma="Kirjaimet"
        kaikki="Kaikki kirjaimet"
        vaihtoehdot={vaihtoehdot}
        valitut={valitut}
        onChange={onChange}
      />,
    )
    return onChange
  }

  it('tyhjä valinta tarkoittaa kaikkia', () => {
    renderoi([])
    expect(screen.getByText('kaikki')).toBeTruthy()
    expect(
      (
        screen.getByRole('button', {
          name: 'Kaikki kirjaimet',
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true)
  })

  it('lisää valinnan vaihtoehtojen järjestyksessä', async () => {
    const onChange = renderoi(['c'])
    await userEvent.click(screen.getByRole('button', { name: 'A' }))
    expect(onChange).toHaveBeenCalledWith(['a', 'c'])
  })

  it('poistaa valitun ja tyhjentää kaikki', async () => {
    const onChange = renderoi(['a', 'c'])
    expect(
      screen.getByRole('button', { name: 'A' }).getAttribute('aria-pressed'),
    ).toBe('true')
    await userEvent.click(screen.getByRole('button', { name: 'A' }))
    expect(onChange).toHaveBeenLastCalledWith(['c'])
    await userEvent.click(
      screen.getByRole('button', { name: 'Kaikki kirjaimet' }),
    )
    expect(onChange).toHaveBeenLastCalledWith([])
  })

  it('näyttää valitut ja vaihtoehtojen kuvaukset', () => {
    renderoi(['a', 'b'])
    expect(screen.getByText('A, B')).toBeTruthy()
    expect(screen.getByText('Toinen kirjain')).toBeTruthy()
  })
})

describe('VuosiKentta', () => {
  const renderoi = (onChange = vi.fn()) => {
    render(
      <VuosiKentta min={1900} max={2026} vuosi={1950} onChange={onChange} />,
    )
    return {
      onChange,
      kentta: screen.getByLabelText('Syntymävuosi') as HTMLInputElement,
    }
  }

  it('hyväksyy välillä olevan vuoden', () => {
    const { onChange, kentta } = renderoi()
    fireEvent.change(kentta, { target: { value: '1975' } })
    expect(onChange).toHaveBeenCalledWith(1975)
  })

  it('näyttää virheen eikä ilmoita välin ulkopuolisesta vuodesta', () => {
    const { onChange, kentta } = renderoi()
    fireEvent.change(kentta, { target: { value: '1850' } })
    expect(onChange).not.toHaveBeenCalled()
    expect(kentta.getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('Anna vuosi väliltä 1900–2026.')).toBeTruthy()
  })

  it('palauttaa voimassa olevan vuoden, kun kentästä poistutaan', () => {
    const { kentta } = renderoi()
    fireEvent.change(kentta, { target: { value: '18' } })
    fireEvent.blur(kentta)
    expect(kentta.value).toBe('1950')
  })

  it('liukusäädin vaihtaa vuoden', () => {
    const { onChange } = renderoi()
    fireEvent.change(screen.getByLabelText('Syntymävuosi liukusäätimellä'), {
      target: { value: '2000' },
    })
    expect(onChange).toHaveBeenCalledWith(2000)
  })
})
