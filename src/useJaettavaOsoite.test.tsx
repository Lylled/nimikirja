// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OSOITTEEN_VIIVE, useJaettavaOsoite } from './useJaettavaOsoite'

describe('useJaettavaOsoite', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    window.history.replaceState(null, '', '/?vanha=1#ankkuri')
  })
  afterEach(() => vi.useRealTimers())

  it('kirjoittaa osoitteen viiveellä ja säilyttää ankkurin', () => {
    renderHook(() => useJaettavaOsoite('?vuosi=1950'))
    expect(window.location.search).toBe('?vanha=1')
    vi.advanceTimersByTime(OSOITTEEN_VIIVE)
    expect(window.location.search).toBe('?vuosi=1950')
    expect(window.location.hash).toBe('#ankkuri')
  })

  it('kirjoittaa vain viimeisimmän arvon, kun arvo vaihtuu nopeasti', () => {
    const kirjoitus = vi.spyOn(window.history, 'replaceState')
    const { rerender } = renderHook(({ haku }) => useJaettavaOsoite(haku), {
      initialProps: { haku: '?vuosi=1950' },
    })
    for (const vuosi of [1951, 1952, 1953]) {
      vi.advanceTimersByTime(OSOITTEEN_VIIVE / 2)
      rerender({ haku: `?vuosi=${vuosi}` })
    }
    vi.advanceTimersByTime(OSOITTEEN_VIIVE)
    expect(kirjoitus).toHaveBeenCalledTimes(1)
    expect(window.location.search).toBe('?vuosi=1953')
    kirjoitus.mockRestore()
  })

  it('kirjoittaa odottavan arvon heti, kun käyttäjä klikkaa', () => {
    renderHook(() => useJaettavaOsoite('?vuosi=1950'))
    document.body.click()
    expect(window.location.search).toBe('?vuosi=1950')
  })

  it('kirjoittaa odottavan arvon heti, kun sivulta poistutaan', () => {
    renderHook(() => useJaettavaOsoite('?vuosi=1950'))
    window.dispatchEvent(new Event('pagehide'))
    expect(window.location.search).toBe('?vuosi=1950')
  })

  it('ei kirjoita uudelleen klikkauksesta, kun arvo on jo kirjoitettu', () => {
    renderHook(() => useJaettavaOsoite('?vuosi=1950'))
    vi.advanceTimersByTime(OSOITTEEN_VIIVE)
    const kirjoitus = vi.spyOn(window.history, 'replaceState')
    document.body.click()
    expect(kirjoitus).not.toHaveBeenCalled()
    kirjoitus.mockRestore()
  })
})
