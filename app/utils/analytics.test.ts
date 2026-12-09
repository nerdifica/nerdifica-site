import { describe, expect, it } from 'vitest'
import { buildConsentScript, pageLocation } from './analytics'

describe('pageLocation', () => {
  it('drops the fragment', () => {
    expect(pageLocation('https://nerdifica.com/pt-br/jogos/tool/x#amigo=abc')).toBe(
      'https://nerdifica.com/pt-br/jogos/tool/x',
    )
  })

  it('keeps the query string (UTM)', () => {
    expect(pageLocation('https://nerdifica.com/pt-br?utm_source=li#secao')).toBe(
      'https://nerdifica.com/pt-br?utm_source=li',
    )
  })

  it('leaves an address without fragment unchanged', () => {
    expect(pageLocation('https://nerdifica.com/pt-br/sobre')).toBe('https://nerdifica.com/pt-br/sobre')
  })

  it('drops an empty fragment', () => {
    expect(pageLocation('https://nerdifica.com/pt-br#')).toBe('https://nerdifica.com/pt-br')
  })
})

describe('buildConsentScript', () => {
  const script = buildConsentScript('G-TEST1234')

  it('configures GA4 without the automatic page_view', () => {
    expect(script).toMatch(/send_page_view:false/)
  })

  it('sends page_location without the fragment from the first hit', () => {
    expect(script).toContain("page_location:location.href.split('#')[0]")
  })
})
