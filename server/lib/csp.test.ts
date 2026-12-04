import { describe, expect, it } from 'vitest'
import {
  buildReportingEndpoints,
  buildScriptSrcPolicy,
  cspHeaderName,
  generateCspNonce,
  resolveCspMode,
} from './csp'

describe('generateCspNonce', () => {
  it('returns base64 with at least 22 chars and differs between calls', () => {
    const a = generateCspNonce()
    const b = generateCspNonce()
    expect(a.length).toBeGreaterThanOrEqual(22)
    expect(a).toMatch(/^[A-Za-z0-9+/=]+$/)
    expect(a).not.toBe(b)
  })
})

describe('resolveCspMode', () => {
  it('accepts the three modes, case and whitespace insensitive', () => {
    expect(resolveCspMode('off')).toBe('off')
    expect(resolveCspMode('report-only')).toBe('report-only')
    expect(resolveCspMode('enforce')).toBe('enforce')
    expect(resolveCspMode('  ENFORCE ')).toBe('enforce')
    expect(resolveCspMode('Off')).toBe('off')
  })
  it('falls back to report-only for invalid or empty values', () => {
    expect(resolveCspMode('banana')).toBe('report-only')
    expect(resolveCspMode('')).toBe('report-only')
    expect(resolveCspMode(undefined)).toBe('report-only')
    expect(resolveCspMode(42)).toBe('report-only')
  })
})

describe('cspHeaderName', () => {
  it('maps modes to header names', () => {
    expect(cspHeaderName('enforce')).toBe('Content-Security-Policy')
    expect(cspHeaderName('report-only')).toBe('Content-Security-Policy-Report-Only')
  })
})

describe('buildScriptSrcPolicy', () => {
  const policy = buildScriptSrcPolicy('abc123==', { reportUri: '/_csp-report', reportToGroup: 'csp' })
  it('has the exact policy', () => {
    expect(policy).toBe(
      "script-src 'nonce-abc123==' 'strict-dynamic' https: 'unsafe-inline' 'report-sample'; report-uri /_csp-report; report-to csp"
    )
  })
  it('does not set style-src', () => {
    expect(policy).not.toContain('style-src')
  })
})

describe('buildReportingEndpoints', () => {
  it('builds the header value', () => {
    expect(buildReportingEndpoints('https://host', 'csp', '/_csp-report')).toBe(
      'csp="https://host/_csp-report"'
    )
  })
})
