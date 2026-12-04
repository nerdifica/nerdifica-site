// Matches an opening <script ...> or <link ...> tag (quoted attribute values may contain '>').
// The lookahead rejects look-alikes such as <scripts>.
const TAG = /<(script|link)(?=[\s/>])((?:[^>"']|"[^"]*"|'[^']*')*)>/gi

function needsNonce(name: string, attrs: string): boolean {
  if (/\snonce\s*=/i.test(attrs)) return false
  if (name === 'script') return true
  const rel = /\srel\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1]?.toLowerCase()
  if (rel === 'modulepreload') return true
  const as = /\sas\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1]?.toLowerCase()
  return rel === 'preload' && as === 'script'
}

/**
 * Adds `nonce="..."` to <script> tags and script preload links. Returns the SAME string when
 * there is nothing to rewrite (the renderer compares chunks by identity).
 */
export function applyNonceToHtml(chunk: string, nonce: string): string {
  if (!/<(?:script|link)/i.test(chunk)) return chunk
  return chunk.replace(TAG, (tag, name: string, attrs: string) =>
    needsNonce(name.toLowerCase(), attrs) ? `<${name} nonce="${nonce}"${attrs}>` : tag
  )
}
