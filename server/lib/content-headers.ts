import type { H3Event } from 'h3'

// Content only changes with a deploy. Five minutes in the browser make going back to a page
// instant, and keep a visitor from holding old text for long after a deploy.
export function setContentHeaders(event: H3Event) {
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300')
  setResponseHeader(event, 'X-Robots-Tag', 'noindex')
}
