export type CspViolation = {
  disposition: 'report-only' | 'enforce'
  directive: string
  blocked: string
  document: string
  source?: string
  line?: number
  sample?: string
}

const MAX_ITEMS = 20
const MAX_URL = 200
const MAX_SAMPLE = 40
const NOISE_SCHEMES = /^(chrome|moz|safari-web)-extension:/i
const CONTENT_TYPES = new Set(['application/csp-report', 'application/reports+json', 'application/json'])

/** Reads a stream into a string, giving up (null) once it exceeds `maxBytes`. */
export async function readLimitedBody(
  stream: AsyncIterable<Uint8Array>,
  maxBytes: number
): Promise<string | null> {
  const parts: Uint8Array[] = []
  let total = 0
  for await (const chunk of stream) {
    total += chunk.byteLength
    if (total > maxBytes) return null
    parts.push(chunk)
  }
  return Buffer.concat(parts).toString('utf8')
}

const str = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined)

/** Drops query and fragment (they can carry tokens) and truncates. */
function cleanUrl(value: string | undefined): string {
  if (!value) return ''
  return value.replace(/[?#].*$/s, '').slice(0, MAX_URL)
}

function toViolation(raw: Record<string, unknown>, modern: boolean): CspViolation | null {
  const get = (legacyKey: string, modernKey: string) => raw[modern ? modernKey : legacyKey]
  const blockedRaw = str(get('blocked-uri', 'blockedURL')) ?? ''
  if (NOISE_SCHEMES.test(blockedRaw)) return null

  const directive =
    str(get('effective-directive', 'effectiveDirective')) ??
    str(get('violated-directive', 'violatedDirective'))?.split(/\s+/)[0] ??
    ''
  const disposition = str(raw.disposition) === 'enforce' ? 'enforce' : 'report-only'
  const source = cleanUrl(str(get('source-file', 'sourceFile')))
  const line = get('line-number', 'lineNumber')
  const sample = str(get('script-sample', 'sample'))

  const violation: CspViolation = {
    disposition,
    directive: directive.slice(0, MAX_URL),
    blocked: cleanUrl(blockedRaw),
    document: cleanUrl(str(get('document-uri', 'documentURL'))),
  }
  if (source) violation.source = source
  if (typeof line === 'number' && Number.isFinite(line)) violation.line = line
  if (sample) violation.sample = sample.slice(0, MAX_SAMPLE)
  return violation
}

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/**
 * Parses `application/csp-report` (legacy), `application/reports+json` (Reporting API) and
 * `application/json` bodies. null = invalid JSON or unknown format; [] = nothing worth logging.
 */
export function parseCspReports(contentType: string, raw: string): CspViolation[] | null {
  const type = contentType.split(';')[0]!.trim().toLowerCase()
  if (!CONTENT_TYPES.has(type)) return null

  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }

  const out: CspViolation[] = []
  if (Array.isArray(data)) {
    for (const entry of data.slice(0, MAX_ITEMS)) {
      if (!isObject(entry) || entry.type !== 'csp-violation' || !isObject(entry.body)) continue
      const v = toViolation(entry.body, true)
      if (v) out.push(v)
    }
    return out
  }
  if (isObject(data) && isObject(data['csp-report'])) {
    const v = toViolation(data['csp-report'], false)
    if (v) out.push(v)
    return out
  }
  return null
}
