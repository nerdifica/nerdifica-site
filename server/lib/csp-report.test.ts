import { describe, expect, it } from 'vitest'
import { parseCspReports, readLimitedBody } from './csp-report'

const legacy = (over: Record<string, unknown> = {}) =>
  JSON.stringify({
    'csp-report': {
      'document-uri': 'https://nerdifica.com/pt-br/ferramentas?x=1#top',
      'blocked-uri': 'https://evil.example.com/a.js?token=secret#h',
      'effective-directive': 'script-src-elem',
      'violated-directive': 'script-src-elem',
      disposition: 'report',
      'source-file': 'https://nerdifica.com/pt-br/x?y=2',
      'line-number': 12,
      'script-sample': 'alert(1)',
      ...over,
    },
  })

const modern = (body: Record<string, unknown> = {}, type = 'csp-violation') =>
  JSON.stringify([
    {
      type,
      body: {
        documentURL: 'https://nerdifica.com/pt-br/ferramentas?x=1#top',
        blockedURL: 'https://evil.example.com/a.js?token=secret#h',
        effectiveDirective: 'script-src-elem',
        disposition: 'report',
        sourceFile: 'https://nerdifica.com/pt-br/x?y=2',
        lineNumber: 12,
        sample: 'alert(1)',
        ...body,
      },
    },
  ])

describe('parseCspReports', () => {
  it('maps both formats to the same violation, without query/fragment', () => {
    const expected = {
      disposition: 'report-only',
      directive: 'script-src-elem',
      blocked: 'https://evil.example.com/a.js',
      document: 'https://nerdifica.com/pt-br/ferramentas',
      source: 'https://nerdifica.com/pt-br/x',
      line: 12,
      sample: 'alert(1)',
    }
    expect(parseCspReports('application/csp-report', legacy())).toEqual([expected])
    expect(parseCspReports('application/reports+json', modern())).toEqual([expected])
    expect(parseCspReports('application/json', legacy())).toEqual([expected])
    expect(parseCspReports('application/json', modern())).toEqual([expected])
  })

  it('maps enforce disposition and ignores content-type parameters', () => {
    const r = parseCspReports('application/csp-report; charset=utf-8', legacy({ disposition: 'enforce' }))
    expect(r?.[0]?.disposition).toBe('enforce')
  })

  it('truncates long fields', () => {
    const long = 'https://a.example.com/' + 'x'.repeat(500)
    const r = parseCspReports('application/csp-report', legacy({ 'blocked-uri': long, 'script-sample': 'y'.repeat(100) }))!
    expect(r[0]!.blocked.length).toBe(200)
    expect(r[0]!.sample!.length).toBe(40)
  })

  it('drops extension noise but keeps inline and eval', () => {
    for (const scheme of ['chrome-extension', 'moz-extension', 'safari-web-extension']) {
      expect(parseCspReports('application/csp-report', legacy({ 'blocked-uri': `${scheme}://abc/x.js` }))).toEqual([])
    }
    expect(parseCspReports('application/csp-report', legacy({ 'blocked-uri': 'inline' }))![0]!.blocked).toBe('inline')
    expect(parseCspReports('application/csp-report', legacy({ 'blocked-uri': 'eval' }))![0]!.blocked).toBe('eval')
  })

  it('only keeps csp-violation entries of reports+json', () => {
    expect(parseCspReports('application/reports+json', modern({}, 'deprecation'))).toEqual([])
  })

  it('truncates to 20 items', () => {
    const item = JSON.parse(modern())[0]
    const r = parseCspReports('application/reports+json', JSON.stringify(Array(30).fill(item)))
    expect(r).toHaveLength(20)
  })

  it('returns null for invalid JSON or unknown shapes', () => {
    expect(parseCspReports('application/json', '{not json')).toBeNull()
    expect(parseCspReports('application/json', '{"foo":1}')).toBeNull()
    expect(parseCspReports('application/json', '"str"')).toBeNull()
    expect(parseCspReports('text/plain', legacy())).toBeNull()
  })
})

async function* chunks(...parts: string[]) {
  for (const p of parts) yield new TextEncoder().encode(p)
}

describe('readLimitedBody', () => {
  it('reads a body within the limit', async () => {
    expect(await readLimitedBody(chunks('ab', 'cd'), 8192)).toBe('abcd')
  })
  it('returns null above the limit', async () => {
    expect(await readLimitedBody(chunks('x'.repeat(5000), 'y'.repeat(4000)), 8192)).toBeNull()
  })
})
