import { describe, expect, it } from 'vitest'
import { applyNonceToHead, applyNonceToParts } from './csp-apply'

const N = 'n0nce=='
const parts = () => ({
  head: ['<script src="/a.js"></script>'],
  bodyPrepend: ['<script>1</script>'],
  body: ['<div>x</div>'],
  bodyAppend: ['<link rel="modulepreload" href="/b.js">'],
})

describe('applyNonceToParts', () => {
  it('rewrites every part and reports true', () => {
    const p = parts()
    expect(applyNonceToParts(p, 'report-only', N)).toBe(true)
    expect(p.head[0]).toBe(`<script nonce="${N}" src="/a.js"></script>`)
    expect(p.bodyPrepend[0]).toBe(`<script nonce="${N}">1</script>`)
    expect(p.bodyAppend[0]).toBe(`<link nonce="${N}" rel="modulepreload" href="/b.js">`)
    expect(p.body[0]).toBe('<div>x</div>')
  })
  it('does nothing in off mode', () => {
    const p = parts()
    expect(applyNonceToParts(p, 'off', N)).toBe(false)
    expect(p).toEqual(parts())
  })
  it('works in enforce mode', () => {
    expect(applyNonceToParts(parts(), 'enforce', N)).toBe(true)
  })
})

describe('applyNonceToHead', () => {
  it('adds a nonce to late tags in the head only', () => {
    const html = `<html><head><script type="application/json" data-nuxt-i18n-slp="a">{}</script></head><body><script>evil()</script></body></html>`
    expect(applyNonceToHead(html, N)).toBe(
      `<html><head><script nonce="${N}" type="application/json" data-nuxt-i18n-slp="a">{}</script></head><body><script>evil()</script></body></html>`
    )
  })
  it('keeps already nonced tags and returns the same string when nothing changes', () => {
    const html = `<html><head><script nonce="${N}"></script></head><body><script>x</script></body></html>`
    expect(applyNonceToHead(html, N)).toBe(html)
  })
  it('leaves a document without </head> untouched', () => {
    const html = '<script>x</script>'
    expect(applyNonceToHead(html, N)).toBe(html)
  })
})
