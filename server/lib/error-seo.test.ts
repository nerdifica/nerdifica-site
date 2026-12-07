import { describe, expect, it } from 'vitest'
import {
  applyErrorHeaders,
  type HeaderTarget,
  isErrorRender,
  stripUrlLinkHeader,
  stripUrlLinks,
} from './error-seo'

describe('stripUrlLinks', () => {
  it('removes canonical and alternate links and keeps everything else', () => {
    const head = [
      '<title>404</title>',
      '<link rel="canonical" href="https://nerdifica.com/pt-br/x">',
      '<link rel="alternate" href="https://nerdifica.com/pt-br/x" hreflang="x-default">',
      "<link href='/pt-br/x.md' rel='alternate' type='text/markdown'>",
      '<link rel=canonical href=/pt-br/x>',
      '<link rel="icon" href="/favicon.ico">',
      '<link rel="stylesheet" href="/_nuxt/entry.css">',
      '<link data-rel="alternate" rel="modulepreload" href="/_nuxt/a.js">',
      '<meta name="robots" content="noindex, follow">',
    ].join('')
    expect(stripUrlLinks(head)).toBe(
      '<title>404</title><link rel="icon" href="/favicon.ico">' +
        '<link rel="stylesheet" href="/_nuxt/entry.css">' +
        '<link data-rel="alternate" rel="modulepreload" href="/_nuxt/a.js">' +
        '<meta name="robots" content="noindex, follow">'
    )
  })

  it('stays fast on pathological input', () => {
    const start = performance.now()
    stripUrlLinks('<link '.repeat(50_000))
    expect(performance.now() - start).toBeLessThan(500)
  })
})

describe('stripUrlLinkHeader', () => {
  it('keeps only the entries that do not point at the requested URL', () => {
    expect(
      stripUrlLinkHeader(
        '<https://nerdifica.com/pt-br/x.md>; rel="alternate"; type="text/markdown", ' +
          '<https://nerdifica.com/llms.txt>; rel="describedby", ' +
          '<https://nerdifica.com/pt-br/x>; rel="canonical", ' +
          '<https://nerdifica.com/pt-br/x>; rel="alternate"; hreflang="pt-BR"'
      )
    ).toBe('<https://nerdifica.com/llms.txt>; rel="describedby"')
  })

  it('returns an empty string when nothing is left', () => {
    expect(stripUrlLinkHeader('<https://nerdifica.com/pt-br/x.md>; rel="alternate"')).toBe('')
  })
})

describe('isErrorRender', () => {
  it('is true for error statuses and for the internal error-page render', () => {
    expect(isErrorRender('/pt-br/financas', 200)).toBe(false)
    expect(isErrorRender('/pt-br', 301)).toBe(false)
    expect(isErrorRender('/pt-br/x', 404)).toBe(true)
    expect(isErrorRender('/pt-br/x', 500)).toBe(true)
    expect(isErrorRender('/__nuxt_error?statusCode=404', 200)).toBe(true)
  })
})

function fakeResponse(initial: Record<string, string>): HeaderTarget & {
  headers: Map<string, string>
} {
  const headers = new Map(Object.entries(initial))
  return {
    headers,
    getHeader: (name) => headers.get(name.toLowerCase()),
    setHeader: (name, value) => headers.set(name.toLowerCase(), value),
    removeHeader: (name) => headers.delete(name.toLowerCase()),
  }
}

describe('applyErrorHeaders', () => {
  const indexable = {
    'x-robots-tag': 'index, follow',
    link: '<https://nerdifica.com/pt-br/x.md>; rel="alternate", <https://nerdifica.com/llms.txt>; rel="describedby"',
  }

  it('leaves 2xx and 3xx responses untouched', () => {
    for (const status of [200, 204, 301, 304]) {
      const res = fakeResponse(indexable)
      applyErrorHeaders(status, res)
      expect(Object.fromEntries(res.headers)).toEqual(indexable)
    }
  })

  it('marks 4xx and 5xx noindex and filters the Link header', () => {
    for (const status of [404, 410, 500]) {
      const res = fakeResponse(indexable)
      applyErrorHeaders(status, res)
      expect(res.headers.get('x-robots-tag')).toBe('noindex, follow')
      expect(res.headers.get('link')).toBe('<https://nerdifica.com/llms.txt>; rel="describedby"')
    }
  })

  it('removes the Link header instead of sending it empty', () => {
    const res = fakeResponse({ link: '<https://nerdifica.com/pt-br/x.md>; rel="alternate"' })
    applyErrorHeaders(404, res)
    expect(res.headers.has('link')).toBe(false)
    expect(res.headers.get('x-robots-tag')).toBe('noindex, follow')
  })

  it('works when no Link header was set', () => {
    const res = fakeResponse({})
    applyErrorHeaders(404, res)
    expect(Object.fromEntries(res.headers)).toEqual({ 'x-robots-tag': 'noindex, follow' })
  })
})
