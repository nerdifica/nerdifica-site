import { enabledLocales, niches, tools } from '#niches-sitemap-data'
import type { Locale } from '~/types/niche'

// Locales that exist in the code base but are switched off (see `enabledLocales` in
// nuxt.config.ts). Their URLs answer 301 to the pt-br equivalent, or to /pt-br when there is none.
const KNOWN_LOCALES: Locale[] = ['pt-br', 'es', 'en']
const DEFAULT_LOCALE: Locale = 'pt-br'

function resolveDisabledLocaleRedirect(pathname: string): string | null {
  // Check the locale prefix on the raw segment first: most requests are not for a disabled
  // locale, and decoding every segment up front would throw on malformed percent-encoding.
  const [, prefix, ...rawSegments] = pathname.split('/')
  const locale = KNOWN_LOCALES.find((code) => code === prefix)
  if (!locale || enabledLocales.includes(locale)) return null

  let segments: string[]
  try {
    segments = rawSegments.map((s) => decodeURIComponent(s))
  } catch {
    // Malformed percent-encoding (e.g. /es/%zz): no equivalent can be resolved.
    return `/${DEFAULT_LOCALE}`
  }

  const rest = segments.filter(Boolean)
  const niche = niches.find((n) => n.slug[locale] === rest[0])
  if (!niche) return `/${DEFAULT_LOCALE}`

  const nicheHub = `/${DEFAULT_LOCALE}/${niche.slug[DEFAULT_LOCALE]}`
  if (rest[1] === 'tool' && rest[2]) {
    const tool = tools.find((t) => t.nicheId === niche.id && t.slug[locale] === rest[2])
    if (tool) return `${nicheHub}/tool/${tool.slug[DEFAULT_LOCALE]}`
  }
  return nicheHub
}

export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  const target = resolveDisabledLocaleRedirect(url.pathname)
  if (!target) return
  return sendRedirect(event, `${target}${url.search}`, 301)
})
