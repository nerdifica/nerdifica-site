import { blogPaths, enabledLocales, niches, staticPaths, tools } from '#niches-sitemap-data'
import { resolveLocaleRedirect } from '../lib/locale-redirect'

// URLs of locales that exist in the code base but are switched off (see `enabledLocales` in
// nuxt.config.ts) answer 301 to their pt-br equivalent, or 404 without one; tools requested under a
// niche they moved out of answer 301 to their current niche. Rules in server/lib/locale-redirect.ts.
const data = { niches, tools, enabledLocales, blogPaths, staticPaths }

export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  const target = resolveLocaleRedirect(url.pathname, data)
  if (!target) return
  return sendRedirect(event, `${target}${url.search}`, 301)
})
