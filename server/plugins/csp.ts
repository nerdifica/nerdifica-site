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
    event.context.cspNonce = nonce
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

  // Second pass: other plugins (e.g. @nuxtjs/i18n's strict-SEO JSON block) append their own tags
  // to the head after this plugin's `render:html` hook ran. Tags that already carry a nonce are
  // left alone, so this only touches late additions.
  nitroApp.hooks.hook('render:response', (response, { event }) => {
    const nonce = event.context.cspNonce as string | undefined
    if (nonce && typeof response.body === 'string') {
      response.body = applyNonceToHtml(response.body, nonce)
    }
  })
})
