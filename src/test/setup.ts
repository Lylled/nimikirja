import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Kirjastotestit ajetaan Nodessa, jossa selainta ei ole.
if (typeof window !== 'undefined') {
  afterEach(() => {
    cleanup()
    window.history.replaceState(null, '', '/')
  })
}

// jsdomissa ei ole modaalisen dialogin toteutusta.
if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
}
