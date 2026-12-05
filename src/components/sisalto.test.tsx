// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SIIRTYMA } from '../lib/alueet'
import { HISTORIARAJAT, OLETUSRAJAT } from '../lib/generator'
import { REPO } from '../lib/repo'
import Menetelmat from './Menetelmat'
import { SukunimiInfo } from './SukunimiInfo'

describe('SukunimiInfo', () => {
  it('kertoo siirtymäajan vakioista', () => {
    render(<SukunimiInfo />)
    expect(
      screen.getByText(
        new RegExp(`${SIIRTYMA.alku}–${SIIRTYMA.loppu - 1} sukunimi`),
      ),
    ).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'Lähteet' }).getAttribute('href'),
    ).toMatch(/docs\/data-sources\.md#sukunimet$/)
  })
})

describe('Menetelmat', () => {
  it('kertoo luokittelun rajat vakioista', () => {
    const { container } = render(<Menetelmat />)
    const teksti = container.textContent ?? ''
    expect(teksti).toContain(
      `${OLETUSRAJAT.hyvinYleinen} yleisintä nimeä ovat hyvin yleisiä, sijat ${OLETUSRAJAT.hyvinYleinen + 1}–${OLETUSRAJAT.yleinen} yleisiä`,
    )
    expect(teksti).toContain(
      `rajat ovat ${HISTORIARAJAT.hyvinYleinen} ja ${HISTORIARAJAT.yleinen}`,
    )
  })

  it('linkittää aineistotiedostot repositorioon', () => {
    render(<Menetelmat />)
    for (const linkki of screen.getAllByRole('link')) {
      const href = linkki.getAttribute('href') ?? ''
      if (href.startsWith('http')) expect(href.startsWith(REPO)).toBe(true)
    }
  })
})
