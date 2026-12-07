import type { OutgoingHttpHeaders, ServerResponse } from 'node:http'
import { applyErrorHeaders, isErrorRender, stripUrlLinks } from '../lib/error-seo'

// Error responses answer "noindex, follow" and carry no canonical, hreflang or Link alternate
// pointing at the missing URL (rules in server/lib/error-seo.ts; app/error.vue sets the meta tag).
//
// Headers: fixed when the status line is written, where the final status is known. That covers
// every way an error leaves the server (Nuxt error page, JSON errors, nuxt-ai-ready's .md 404) and
// never touches a 2xx/3xx response, whatever errors were captured along the way.
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('request', (event) => {
    const res = event.node.res as ServerResponse
    if (typeof res.writeHead !== 'function') return
    const writeHead = res.writeHead
    res.writeHead = function (this: ServerResponse, statusCode: number, ...rest: unknown[]) {
      applyErrorHeaders(statusCode, this)
      // writeHead(status, [statusMessage], [headers]): headers passed here win over setHeader.
      const headers = rest.find((arg) => arg && typeof arg === 'object') as
        | OutgoingHttpHeaders
        | undefined
      if (headers && statusCode >= 400) {
        const fixed = new Map<string, OutgoingHttpHeaders[string]>(Object.entries(headers))
        applyErrorHeaders(statusCode, {
          getHeader: (name) => fixed.get(name.toLowerCase()) as string | undefined,
          setHeader: (name, value) => fixed.set(name.toLowerCase(), value),
          removeHeader: (name) => fixed.delete(name.toLowerCase()),
        })
        for (const key of Object.keys(headers)) delete headers[key]
        Object.assign(headers, Object.fromEntries(fixed))
      }
      return writeHead.call(this, statusCode, ...(rest as []))
    } as ServerResponse['writeHead']
  })

  // Body: the error page's <head> gets canonical/hreflang/alternate links from the SEO modules.
  nitroApp.hooks.hook('render:html', (html, { event }) => {
    if (!isErrorRender(event.path, getResponseStatus(event))) return
    html.head = html.head.map(stripUrlLinks)
  })
})
