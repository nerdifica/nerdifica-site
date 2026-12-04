import { describe, expect, it } from 'vitest'
import { checkCspHtml, extractHeaderNonce } from './csp-html.mjs'

const N = 'AbC+/123=='

const GOOD = `<!DOCTYPE html><html><head><title>t</title>
<link rel="stylesheet" href="/_nuxt/a.css">
<link rel="modulepreload" as="script" crossorigin href="/_nuxt/entry.js" nonce="${N}">
<script type="application/ld+json" nonce="${N}">{"@type":"FAQPage","text":"use onclick=x in <b>html</b>"}</script>
</head><body><div id="__nuxt"><a href="/pt-br">ok</a></div>
<script type="application/json" id="__NUXT_DATA__" data-ssr="true" nonce="${N}">[1,2]</script>
<script type="module" src="/_nuxt/entry.js" crossorigin nonce="${N}"></script></body></html>`

describe('extractHeaderNonce', () => {
  it('reads the nonce from a CSP header value', () => {
    expect(extractHeaderNonce(`script-src 'nonce-${N}' 'strict-dynamic' https:; report-uri /x`)).toBe(N)
  })
  it('returns null when there is none', () => {
    expect(extractHeaderNonce("script-src 'self'")).toBeNull()
    expect(extractHeaderNonce('')).toBeNull()
    expect(extractHeaderNonce(null)).toBeNull()
  })
})

describe('checkCspHtml', () => {
  it('accepts a clean page', () => {
    expect(checkCspHtml(GOOD, N)).toEqual([])
  })
  it('flags scripts without nonce or with another nonce', () => {
    expect(checkCspHtml('<script>1</script>', N)).toHaveLength(1)
    expect(checkCspHtml('<script nonce="other" src="/a.js"></script>', N)).toHaveLength(1)
  })
  it('flags modulepreload without nonce', () => {
    expect(checkCspHtml('<link rel="modulepreload" href="/a.js">', N)).toHaveLength(1)
  })
  it('flags inline event handlers and javascript: links', () => {
    expect(checkCspHtml('<button onclick="x()">a</button>', N)).toHaveLength(1)
    expect(checkCspHtml('<a href="javascript:void(0)">a</a>', N)).toHaveLength(1)
  })
  it('ignores "onclick=" text inside script bodies', () => {
    expect(checkCspHtml(`<script nonce="${N}">var s = '<a onclick=1>'</script>`, N)).toEqual([])
  })
})
