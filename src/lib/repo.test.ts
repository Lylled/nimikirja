import { describe, expect, it } from 'vitest'
import { REPO, repoTiedosto } from './repo'

describe('repoTiedosto', () => {
  it('osoittaa päähaaran tiedostoon', () => {
    expect(repoTiedosto('docs/data-sources.md')).toBe(
      `${REPO}/blob/main/docs/data-sources.md`,
    )
  })
})
