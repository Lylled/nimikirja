// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HISTORIADATA, HISTORIARAJAT } from '../lib/generator'
import { KorttiDialogi } from './KorttiDialogi'
import { NimiKortti } from './NimiKortti'
import { SukunimiKortti } from './SukunimiKortti'
import { Tulokset } from './Tulokset'

describe('KorttiDialogi', () => {
  it('avautuu modaalina ja sulkeutuu painikkeesta', async () => {
    const onClose = vi.fn()
    render(
      <KorttiDialogi otsikko="Aino" kirjattu="Aina" onClose={onClose}>
        <p>Sisältö</p>
      </KorttiDialogi>,
    )
    const dialogi = screen.getByRole('dialog', { name: /^Aino ?\(Aina\)$/ })
    expect(dialogi.hasAttribute('open')).toBe(true)
    expect(within(dialogi).getByText('Sisältö')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Sulje' }))
    expect(onClose).toHaveBeenCalled()
  })
})

describe('NimiKortti', () => {
  it('näyttää alkuperän, tyylit ja suosion', () => {
    render(<NimiKortti nimi="Aino" sukupuoli="nainen" onClose={() => {}} />)
    for (const otsikko of ['Alkuperä', 'Tyylit', 'Suosio 1900–2026']) {
      expect(screen.getByRole('heading', { name: otsikko })).toBeTruthy()
    }
    expect(screen.getByRole('img', { name: /Nimen Aino osuus/ })).toBeTruthy()
  })

  it('kertoo, jos nimi ei ole ollut 100 yleisimmän joukossa', () => {
    render(<NimiKortti nimi="Brita" sukupuoli="nainen" onClose={() => {}} />)
    expect(
      screen.getByText(/ei ole ollut minkään vuosikymmenen 100 yleisimmän/),
    ).toBeTruthy()
  })

  it('näyttää arvioidun yleisyyden lyhyillä nimillä', () => {
    render(
      <NimiKortti
        nimi="Maria"
        sukupuoli="nainen"
        arvio={{
          otsikko: 'Arvioitu yleisyys 1700–1899',
          data: HISTORIADATA,
          rajat: HISTORIARAJAT,
        }}
        onClose={() => {}}
      />,
    )
    expect(
      screen.getByRole('heading', { name: 'Arvioitu yleisyys 1700–1899' }),
    ).toBeTruthy()
    expect(screen.getAllByText('hyvin yleinen').length).toBeGreaterThan(0)
  })
})

describe('SukunimiKortti', () => {
  it('näyttää sukunimen tyypin, alueen ja kantajat', () => {
    render(
      <SukunimiKortti
        suku={{ muoto: 'suku', sukunimi: 'Virtanen' }}
        sukupuoli="mies"
        onClose={() => {}}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Sukunimi' })).toBeTruthy()
    expect(screen.getByText(/Tyypillinen alue: .+ Nykyisin noin/)).toBeTruthy()
  })

  it('selittää isännimen ja talonnimen', () => {
    render(
      <SukunimiKortti
        suku={{
          muoto: 'isatalo',
          isannimi: 'Juhonpoika',
          kirjattuIsannimi: 'Johansson',
          sukunimi: 'Mäkelä',
        }}
        sukupuoli="mies"
        onClose={() => {}}
      />,
    )
    expect(
      screen.getByRole('dialog', {
        name: /^Juhonpoika Mäkelä ?\(Johansson\)$/,
      }),
    ).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Talonnimi' })).toBeTruthy()
    expect(screen.getByText(/kenen poika hahmo on/)).toBeTruthy()
  })
})

describe('Tulokset', () => {
  const tulos = {
    hyvinYleinen: [
      { nimi: 'Juho', sukupuoli: 'mies' as const, kirjattu: 'Johan' },
    ],
    yleinen: [{ nimi: 'Aino', sukupuoli: 'nainen' as const }],
    harvinaisempi: [],
  }
  const kuvaukset = { hyvinYleinen: 'A', yleinen: 'B', harvinaisempi: 'C' }

  it('näyttää kategoriat ja tyhjän kategorian viestin', () => {
    render(
      <Tulokset
        tulos={tulos}
        sukunimet={new Map()}
        kuvaukset={kuvaukset}
        onValitse={() => {}}
      />,
    )
    expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual([
      'Hyvin yleinen',
      'Yleinen',
      'Hieman harvinaisempi',
    ])
    expect(screen.getByText('Ei nimiä valituilla rajauksilla.')).toBeTruthy()
    expect(screen.getByText('(Johan)')).toBeTruthy()
  })

  it('yhdistää isännimen kirjattuun muotoon ja kertoo valitun osan', async () => {
    const onValitse = vi.fn()
    render(
      <Tulokset
        tulos={tulos}
        sukunimet={
          new Map([
            [
              'Juho',
              {
                muoto: 'isatalo' as const,
                isannimi: 'Matinpoika',
                kirjattuIsannimi: 'Mattsson',
                sukunimi: 'Mäkelä',
              },
            ],
          ])
        }
        kuvaukset={kuvaukset}
        onValitse={onValitse}
      />,
    )
    expect(screen.getByText('(Johan Mattsson)')).toBeTruthy()
    await userEvent.click(
      screen.getByRole('button', { name: 'Matinpoika Mäkelä' }),
    )
    expect(onValitse).toHaveBeenCalledWith(tulos.hyvinYleinen[0], 'suku')
    await userEvent.click(screen.getByRole('button', { name: 'Aino' }))
    expect(onValitse).toHaveBeenLastCalledWith(tulos.yleinen[0], 'etu')
  })
})
