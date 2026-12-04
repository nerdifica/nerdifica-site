import {
  buildReportingEndpoints,
  buildScriptSrcPolicy,
  cspHeaderName,
  generateCspNonce,
  resolveCspMode,
} from '../lib/csp'
import { applyNonceToHtml } from '../lib/csp-html'

const REPORT_PATH = '/_csp-report'
const REPORT_GROUP = 'csp'

// Per-request nonce CSP for scripts. Runs on `render:html`, i.e. only for pages rendered by the
// Nuxt renderer; sitemap, robots, ads.txt, /_nuxt/* and redirects never reach this hook.
export default defineNitroPlugin((nitroApp) => {
  if (import.meta.dev || import.meta.prerender) return

  nitroApp.hooks.hook('render:html', (html, { event }) => {
    const mode = resolveCspMode(useRuntimeConfig(event).csp?.mode)
    if (mode === 'off') return

    const nonce = generateCspNonce()
    html.head = html.head.map((chunk) => applyNonceToHtml(chunk, nonce))
    html.bodyPrepend = html.bodyPrepend.map((chunk) => applyNonceToHtml(chunk, nonce))
    html.body = html.body.map((chunk) => applyNonceToHtml(chunk, nonce))
    html.bodyAppend = html.bodyAppend.map((chunk) => applyNonceToHtml(chunk, nonce))

    const { origin } = getRequestURL(event, { xForwardedHost: true, xForwardedProto: true })
    setResponseHeader(
      event,
      cspHeaderName(mode),
      buildScriptSrcPolicy(nonce, { reportUri: REPORT_PATH, reportToGroup: REPORT_GROUP })
    )
    setResponseHeader(
      event,
      'Reporting-Endpoints',
      buildReportingEndpoints(origin, REPORT_GROUP, REPORT_PATH)
    )
  })
})
