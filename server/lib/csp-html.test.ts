import { describe, expect, it } from 'vitest'
import { applyNonceToHtml } from './csp-html'

const N = 'abc+/=123'

describe('applyNonceToHtml', () => {
  it('adds the nonce to every kind of script', () => {
    const cases = [
      ['<script>var a=1</script>', `<script nonce="${N}">var a=1</script>`],
      ['<script src="/a.js"></script>', `<script nonce="${N}" src="/a.js"></script>`],
      [
        '<script type="module" src="/_nuxt/entry.js" crossorigin></script>',
        `<script nonce="${N}" type="module" src="/_nuxt/entry.js" crossorigin></script>`,
      ],
      [
        '<script type="application/json" id="__NUXT_DATA__" data-ssr="true">[1]</script>',
        `<script nonce="${N}" type="application/json" id="__NUXT_DATA__" data-ssr="true">[1]</script>`,
      ],
      [
        '<script type="application/ld+json">{"a":1}</script>',
        `<script nonce="${N}" type="application/ld+json">{"a":1}</script>`,
      ],
    ]
    for (const [input, expected] of cases) expect(applyNonceToHtml(input!, N)).toBe(expected)
  })

  it('adds the nonce to script preload links only', () => {
    expect(applyNonceToHtml('<link rel="modulepreload" as="script" crossorigin href="/a.js">', N)).toBe(
      `<link nonce="${N}" rel="modulepreload" as="script" crossorigin href="/a.js">`
    )
    expect(applyNonceToHtml('<link rel="preload" as="script" href="/a.js">', N)).toBe(
      `<link nonce="${N}" rel="preload" as="script" href="/a.js">`
    )
  })

  it('leaves other links alone', () => {
    for (const tag of [
      '<link rel="stylesheet" href="/a.css">',
      '<link rel="preload" as="fetch" href="/_payload.json">',
      '<link rel="preload" as="font" href="/f.woff2">',
      '<link rel="canonical" href="https://x.com/">',
    ]) {
      expect(applyNonceToHtml(tag, N)).toBe(tag)
    }
  })

  it('does not touch tags that already have a nonce', () => {
    const tag = '<script nonce="other" src="/a.js"></script>'
    expect(applyNonceToHtml(tag, N)).toBe(tag)
  })

  it('does not match look-alikes or escaped text', () => {
    for (const text of [
      '<scripts>x</scripts>',
      '&lt;script&gt;alert(1)&lt;/script&gt;',
      String.raw`{"a":"\u003cscript>x\u003c/script>"}`,
      '<p>no tags here</p>',
    ]) {
      expect(applyNonceToHtml(text, N)).toBe(text)
    }
  })

  it('returns the very same string when there is no <script/<link', () => {
    const chunk = '<div id="app"><main>hello</main></div>'
    expect(applyNonceToHtml(chunk, N)).toBe(chunk)
    expect(Object.is(applyNonceToHtml(chunk, N), chunk)).toBe(true)
  })

  it('handles several tags in one chunk', () => {
    expect(applyNonceToHtml('<script src="/a.js"></script><script>1</script>', N)).toBe(
      `<script nonce="${N}" src="/a.js"></script><script nonce="${N}">1</script>`
    )
  })
})
