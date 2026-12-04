// Pure helpers shared by scripts/csp-check.mjs and scripts/smoke.mjs.

/** Returns the base64 nonce of a CSP header value, or null. */
export function extractHeaderNonce(headerValue) {
  const m = /'nonce-([A-Za-z0-9+/=_-]+)'/.exec(headerValue || '')
  return m ? m[1] : null
}

const attr = (tag, name) => {
  const m = new RegExp(String.raw`\s${name}\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))`, 'i').exec(tag)
  return m ? (m[1] ?? m[2] ?? m[3]) : undefined
}

/** Lists the CSP problems of a rendered page (empty = every script carries `nonce`). */
export function checkCspHtml(html, nonce) {
  const problems = []
  const shortTag = (t) => (t.length > 80 ? `${t.slice(0, 77)}...` : t)

  for (const m of html.matchAll(/<script(?=[\s>/])[^>]*>/gi)) {
    const value = attr(m[0], 'nonce')
    if (value === undefined) problems.push(`<script> without nonce: ${shortTag(m[0])}`)
    else if (value !== nonce) problems.push(`<script> with a different nonce: ${shortTag(m[0])}`)
  }
  for (const m of html.matchAll(/<link(?=[\s>/])[^>]*>/gi)) {
    if (!/modulepreload/i.test(attr(m[0], 'rel') || '')) continue
    const value = attr(m[0], 'nonce')
    if (value !== nonce) problems.push(`modulepreload without a valid nonce: ${shortTag(m[0])}`)
  }

  // Attributes are only looked for outside script/style bodies and comments.
  const markup = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '<script></script>')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
  for (const m of markup.matchAll(/<[a-z][^>]*>/gi)) {
    if (/\son[a-z]+\s*=/i.test(m[0])) problems.push(`inline event handler: ${shortTag(m[0])}`)
  }
  if (/href\s*=\s*["']?\s*javascript:/i.test(markup)) problems.push('href="javascript:" link')
  return problems
}
