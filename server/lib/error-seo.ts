// Error responses (404 and friends) must not look indexable. The SEO, i18n and AI-ready modules
// add the site-wide "index, follow" X-Robots-Tag, a canonical, hreflang alternates and a Link header
// pointing at the requested (missing) URL; server/plugins/error-noindex.ts undoes that.

export const ERROR_ROBOTS = 'noindex, follow'

// [^<>] keeps every match inside a single tag, so the scan stays linear on long heads.
const URL_LINK_TAG = /<link\b[^<>]*\srel=["']?(?:canonical|alternate)\b[^<>]*>/gi

/** Removes canonical and alternate links (hreflang, markdown alternates) from a head chunk. */
export function stripUrlLinks(head: string): string {
  return head.replace(URL_LINK_TAG, '')
}

/**
 * Drops alternate and canonical entries from a Link header value (nuxt-ai-ready points them at the
 * missing URL and its .md version), keeping the rest (e.g. rel="describedby" for llms.txt).
 */
export function stripUrlLinkHeader(value: string): string {
  return value
    .split(/,\s*(?=<)/)
    .filter((part) => !/;\s*rel="?(?:alternate|canonical)\b/i.test(part))
    .join(', ')
}

/**
 * Nuxt renders every error page in an internal sub-request to /__nuxt_error (whose own status may
 * still be 200 while rendering). Used only to clean that render's <head>.
 */
export const isErrorRender = (path: string, status: number) =>
  status >= 400 || path.startsWith('/__nuxt_error')

/** The part of a Node response the header fix needs (kept small so it can be faked in tests). */
export interface HeaderTarget {
  getHeader(name: string): number | string | string[] | undefined
  setHeader(name: string, value: string): unknown
  removeHeader(name: string): unknown
}

/**
 * Makes an error response non-indexable: X-Robots-Tag noindex and no Link entries pointing at the
 * missing URL (the header is dropped when nothing is left). Does nothing below 400, so a page that
 * is answered normally can never be marked noindex here.
 */
export function applyErrorHeaders(status: number, target: HeaderTarget): void {
  if (status < 400) return
  target.setHeader('X-Robots-Tag', ERROR_ROBOTS)
  const link = target.getHeader('link')
  if (link === undefined) return
  const kept = stripUrlLinkHeader(Array.isArray(link) ? link.join(', ') : String(link))
  if (kept) target.setHeader('link', kept)
  else target.removeHeader('link')
}
