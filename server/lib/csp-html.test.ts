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

describe('applyNonceToHtml attribute parsing', () => {
  it('handles ">" inside a quoted attribute value', () => {
    expect(applyNonceToHtml('<script data-x="a>b" src="/a.js"></script>', N)).toBe(
      `<script nonce="${N}" data-x="a>b" src="/a.js"></script>`
    )
  })
  it('handles upper case tags', () => {
    expect(applyNonceToHtml('<SCRIPT SRC="/a.js"></SCRIPT>', N)).toBe(
      `<SCRIPT nonce="${N}" SRC="/a.js"></SCRIPT>`
    )
    expect(applyNonceToHtml('<LINK REL="modulepreload" HREF="/a.js">', N)).toBe(
      `<LINK nonce="${N}" REL="modulepreload" HREF="/a.js">`
    )
  })
  it('accepts rel with single quotes or without quotes', () => {
    expect(applyNonceToHtml("<link rel='modulepreload' href='/a.js'>", N)).toBe(
      `<link nonce="${N}" rel='modulepreload' href='/a.js'>`
    )
    expect(applyNonceToHtml('<link rel=modulepreload href=/a.js>', N)).toBe(
      `<link nonce="${N}" rel=modulepreload href=/a.js>`
    )
  })
  it('does not touch a link that already has a nonce', () => {
    const tag = '<link rel="modulepreload" nonce="x" href="/a.js">'
    expect(applyNonceToHtml(tag, N)).toBe(tag)
  })
  it('handles line breaks inside the tag', () => {
    expect(applyNonceToHtml('<script\n  src="/a.js"\n  async></script>', N)).toBe(
      `<script nonce="${N}"\n  src="/a.js"\n  async></script>`
    )
  })
  it('is not fooled by quoted values that look like attributes', () => {
    // " nonce=" inside a value is not a nonce attribute
    expect(applyNonceToHtml('<script data-x="a nonce=b" src="/a.js"></script>', N)).toBe(
      `<script nonce="${N}" data-x="a nonce=b" src="/a.js"></script>`
    )
    // " rel=modulepreload" inside a value does not make a stylesheet a preload
    const sheet = '<link rel="stylesheet" title="x rel=modulepreload" href="/a.css">'
    expect(applyNonceToHtml(sheet, N)).toBe(sheet)
    // " as=script" inside a value does not make a font preload a script preload
    const font = '<link rel="preload" as="font" data-x="as=script" href="/f.woff2">'
    expect(applyNonceToHtml(font, N)).toBe(font)
  })
})
