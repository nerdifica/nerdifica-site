import { applyNonceToHtml } from './csp-html'
import type { CspMode } from './csp'

export type HtmlParts = {
  head: string[]
  bodyPrepend: string[]
  body: string[]
  bodyAppend: string[]
}

/**
 * First pass (`render:html`): rewrites every part of the document. Does nothing when the mode is
 * 'off'. Returns whether a nonce was applied (and so a CSP header must be sent).
 */
export function applyNonceToParts(parts: HtmlParts, mode: CspMode, nonce: string): boolean {
  if (mode === 'off') return false
  for (const key of ['head', 'bodyPrepend', 'body', 'bodyAppend'] as const) {
    parts[key] = parts[key].map((chunk) => applyNonceToHtml(chunk, nonce))
  }
  return true
}

/**
 * Second pass (`render:response`): other plugins append their own tags (e.g. the i18n JSON block)
 * to the head after the first pass. Only the `<head>...</head>` part of the final HTML is
 * rewritten, so markup injected into the body after rendering never receives a nonce.
 */
export function applyNonceToHead(html: string, nonce: string): string {
  const end = html.search(/<\/head\s*>/i)
  if (end === -1) return html
  const head = html.slice(0, end)
  const rewritten = applyNonceToHtml(head, nonce)
  return rewritten === head ? html : rewritten + html.slice(end)
}
