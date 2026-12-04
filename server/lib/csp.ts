import { randomBytes } from 'node:crypto'

export type CspMode = 'off' | 'report-only' | 'enforce'

/** 128-bit random nonce, base64. One per HTML response. */
export function generateCspNonce(): string {
  return randomBytes(16).toString('base64')
}

/** Unknown, empty or non-string values fall back to the safe default (report-only). */
export function resolveCspMode(value: unknown): CspMode {
  const mode = typeof value === 'string' ? value.trim().toLowerCase() : ''
  return mode === 'off' || mode === 'enforce' ? mode : 'report-only'
}

export function cspHeaderName(
  mode: CspMode
): 'Content-Security-Policy' | 'Content-Security-Policy-Report-Only' {
  return mode === 'enforce' ? 'Content-Security-Policy' : 'Content-Security-Policy-Report-Only'
}

// Script-only policy. `'strict-dynamic'` makes CSP3 browsers ignore `https:` and
// `'unsafe-inline'` (kept only as fallbacks for older browsers). object-src/base-uri are sent by nginx.
export function buildScriptSrcPolicy(
  nonce: string,
  opts: { reportUri: string; reportToGroup: string }
): string {
  return `script-src 'nonce-${nonce}' 'strict-dynamic' https: 'unsafe-inline' 'report-sample'; report-uri ${opts.reportUri}; report-to ${opts.reportToGroup}`
}

export function buildReportingEndpoints(origin: string, group: string, path: string): string {
  return `${group}="${origin}${path}"`
}
