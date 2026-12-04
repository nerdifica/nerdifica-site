import { describe, expect, it } from 'vitest'
import type { CspViolation } from './csp-report'
import { createCspReportLogger } from './csp-report-logger'

const violation = (over: Partial<CspViolation> = {}): CspViolation => ({
  disposition: 'report-only',
  directive: 'script-src-elem',
  blocked: 'https://x.com/a.js',
  document: 'https://nerdifica.com/pt-br/ferramentas',
  ...over,
})

function setup(opts: Partial<{ windowMs: number; maxKeys: number; maxLinesPerWindow: number }> = {}) {
  let t = 0
  const lines: string[] = []
  const logger = createCspReportLogger({
    windowMs: 1000,
    maxKeys: 500,
    maxLinesPerWindow: 200,
    ...opts,
    now: () => t,
    write: (l) => lines.push(l),
  })
  return { logger, lines, advance: (ms: number) => (t += ms) }
}

describe('createCspReportLogger', () => {
  it('writes one compact JSON line with only whitelisted fields', () => {
    const { logger, lines } = setup()
    logger.log(violation({ source: 'https://nerdifica.com/a', line: 3, sample: 's' }))
    expect(lines).toHaveLength(1)
    expect(JSON.parse(lines[0]!)).toEqual({
      tag: 'csp-report',
      mode: 'report-only',
      dir: 'script-src-elem',
      blocked: 'https://x.com/a.js',
      doc: '/pt-br/ferramentas',
      src: 'https://nerdifica.com/a',
      line: 3,
      sample: 's',
      n: 1,
    })
    expect(lines[0]).not.toContain('\n')
  })

  it('dedups inside the window and reports the total on the next occurrence after it', () => {
    const { logger, lines, advance } = setup()
    logger.log(violation())
    logger.log(violation())
    logger.log(violation())
    expect(lines).toHaveLength(1)
    advance(1000)
    logger.log(violation())
    expect(lines).toHaveLength(2)
    expect(JSON.parse(lines[1]!).n).toBe(3)
  })

  it('treats different blocked/doc/directive/disposition as different keys', () => {
    const { logger, lines } = setup()
    logger.log(violation())
    logger.log(violation({ blocked: 'https://y.com/b.js' }))
    logger.log(violation({ document: 'https://nerdifica.com/outra' }))
    logger.log(violation({ directive: 'script-src' }))
    logger.log(violation({ disposition: 'enforce' }))
    expect(lines).toHaveLength(5)
  })

  it('caps lines per window and emits a dropped counter in the next one', () => {
    const { logger, lines, advance } = setup({ maxLinesPerWindow: 2 })
    for (let i = 0; i < 5; i++) logger.log(violation({ blocked: `https://x.com/${i}.js` }))
    expect(lines).toHaveLength(2)
    advance(1000)
    logger.log(violation({ blocked: 'https://x.com/z.js' }))
    expect(lines).toHaveLength(4)
    expect(JSON.parse(lines[2]!)).toEqual({ tag: 'csp-report', dropped: 3 })
  })

  it('bounds the key map by clearing it when full', () => {
    const { logger, lines } = setup({ maxKeys: 2 })
    logger.log(violation({ blocked: 'a' }))
    logger.log(violation({ blocked: 'b' }))
    logger.log(violation({ blocked: 'c' })) // map full -> cleared
    logger.log(violation({ blocked: 'a' })) // forgotten, so it is logged again
    expect(lines).toHaveLength(4)
  })
})
