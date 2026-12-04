// Matches an opening <script ...> or <link ...> tag (quoted attribute values may contain '>').
// The lookahead rejects look-alikes such as <scripts>.
const TAG = /<(script|link)(?=[\s/>])((?:[^>"']|"[^"]*"|'[^']*')*)>/gi
// One attribute: name, optionally "=" and a double-quoted, single-quoted or bare value.
const ATTR = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g

/** Attribute name (lower case) -> value, tokenized so quoted values never look like attributes. */
function parseAttrs(attrs: string): Map<string, string> {
  const map = new Map<string, string>()
  for (const m of attrs.matchAll(ATTR)) {
    const name = m[1]!.toLowerCase()
    if (!map.has(name)) map.set(name, m[2] ?? m[3] ?? m[4] ?? '')
  }
  return map
}

function needsNonce(name: string, attrs: string): boolean {
  const map = parseAttrs(attrs)
  if (map.has('nonce')) return false
  if (name === 'script') return true
  const rel = map.get('rel')?.toLowerCase().split(/\s+/) ?? []
  if (rel.includes('modulepreload')) return true
  return rel.includes('preload') && map.get('as')?.toLowerCase() === 'script'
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
