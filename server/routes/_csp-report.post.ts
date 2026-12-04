import { parseCspReports, readLimitedBody } from '../lib/csp-report'
import { createCspReportLogger } from '../lib/csp-report-logger'

const MAX_BODY_BYTES = 8192
const ALLOWED_TYPES = ['application/csp-report', 'application/reports+json', 'application/json']

const logger = createCspReportLogger({
  windowMs: 10 * 60 * 1000,
  maxLinesPerWindow: 200,
  maxKeys: 500,
})

// Receives CSP violation reports (report-uri / report-to). Unauthenticated by design, so it only
// accepts small JSON bodies and always answers without a body.
export default defineEventHandler(async (event) => {
  const contentType = String(getRequestHeader(event, 'content-type') ?? '')
    .split(';')[0]!
    .trim()
    .toLowerCase()
  if (!ALLOWED_TYPES.includes(contentType)) {
    throw createError({ statusCode: 415, statusMessage: 'Unsupported Media Type' })
  }

  const declared = Number(getRequestHeader(event, 'content-length') ?? 0)
  if (declared > MAX_BODY_BYTES) {
    throw createError({ statusCode: 413, statusMessage: 'Payload Too Large' })
  }

  const raw = await readLimitedBody(event.node.req, MAX_BODY_BYTES)
  if (raw === null) {
    throw createError({ statusCode: 413, statusMessage: 'Payload Too Large' })
  }

  const violations = parseCspReports(contentType, raw)
  if (violations === null) {
    throw createError({ statusCode: 400, statusMessage: 'Bad Request' })
  }

  for (const violation of violations) logger.log(violation)

  setResponseHeader(event, 'Cache-Control', 'no-store')
  setResponseStatus(event, 204)
  return null
})
