import type { Locale } from '../../app/types/niche'

// Pure redirect resolution for old or switched-off URLs (see server/middleware/disabled-locale-redirect.ts).
// Kept free of Nuxt/Nitro imports so it can be unit-tested.

export const KNOWN_LOCALES: Locale[] = ['pt-br', 'es', 'en']
export const DEFAULT_LOCALE: Locale = 'pt-br'

interface NicheRef {
  id: string
  slug: Record<Locale, string>
  previousSlugs?: string[]
}

interface ToolRef {
  id: string
  nicheId: string
  slug: Record<Locale, string>
}

export interface LocaleRedirectData {
  niches: NicheRef[]
  tools: ToolRef[]
  enabledLocales: string[]
  /** Paths of the pt-br articles, e.g. /pt-br/financas/blog/como-calcular-juros-compostos. */
  blogPaths: string[]
  /** Paths of the pt-br pages outside the niches, e.g. /pt-br/sobre, /pt-br/autor/nerdifica. */
  staticPaths: string[]
}

const toolPath = (locale: Locale, data: LocaleRedirectData, tool: ToolRef): string | null => {
  const niche = data.niches.find((n) => n.id === tool.nicheId)
  return niche ? `/${locale}/${niche.slug[locale]}/tool/${tool.slug[locale]}` : null
}

/**
 * Where an old URL should answer 301 to, or null when it should be served as is (which is a 404
 * for anything that does not exist).
 *
 * - Switched-off locales (es/en): only to a real pt-br equivalent: the locale root, a niche hub or
 *   niche blog, a tool, an article or a page outside the niches. Slugs match in that locale or in
 *   pt-br (old hreflang links used pt-br slugs under /es and /en). Anything else is left to 404:
 *   Google treats redirects to an unrelated page (home, hub) as soft 404s.
 * - Any locale: a tool requested under a niche it no longer belongs to goes to its current niche
 *   (e.g. /pt-br/jogos/tool/gerador-de-dados, from before the data generator left that niche).
 * - Any locale: a niche's `previousSlugs` go to the same page under its current slug.
 */
export function resolveLocaleRedirect(pathname: string, data: LocaleRedirectData): string | null {
  // Check the locale prefix on the raw segment first: most requests are not for a locale-prefixed
  // old URL, and decoding every segment up front would throw on malformed percent-encoding.
  const [, prefix, ...rawSegments] = pathname.split('/')
  const locale = KNOWN_LOCALES.find((code) => code === prefix)
  if (!locale) return null
  const enabled = data.enabledLocales.includes(locale)

  let segments: string[]
  try {
    segments = rawSegments.map((s) => decodeURIComponent(s).normalize('NFC'))
  } catch {
    // Malformed percent-encoding (e.g. /es/%zz): no equivalent can be resolved.
    return null
  }
  const rest = segments.filter(Boolean)

  if (enabled) {
    const renamed = data.niches.find((n) => n.previousSlugs?.includes(rest[0] ?? ''))
    if (renamed) return pathInNiche(renamed, rest, locale, locale, data)

    if (rest[1] !== 'tool' || !rest[2] || rest.length !== 3) return null
    const niche = data.niches.find((n) => n.slug[locale] === rest[0])
    if (!niche) return null
    const inNiche = data.tools.some((t) => t.nicheId === niche.id && t.slug[locale] === rest[2])
    if (inNiche) return null
    const moved = data.tools.find((t) => t.slug[locale] === rest[2])
    return moved ? toolPath(locale, data, moved) : null
  }

  const target = DEFAULT_LOCALE
  if (rest.length === 0) return `/${target}`

  const staticPath = `/${target}/${rest.join('/')}`
  if (data.staticPaths.includes(staticPath)) return encodeURI(staticPath)

  const niche = data.niches.find(
    (n) => matches(n.slug, rest[0], locale, target) || n.previousSlugs?.includes(rest[0] ?? '')
  )
  return niche ? pathInNiche(niche, rest, locale, target, data) : null
}

/** Slugs match in the locale of the old URL or in the target one. */
const matches = (
  slug: Record<Locale, string>,
  value: string | undefined,
  locale: Locale,
  target: Locale
) => value !== undefined && (slug[locale] === value || slug[target] === value)

/** Current URL, in `target`, of the hub, tool, blog or article `rest` points to; null if none. */
function pathInNiche(
  niche: NicheRef,
  rest: string[],
  locale: Locale,
  target: Locale,
  data: LocaleRedirectData
): string | null {
  const nicheHub = `/${target}/${niche.slug[target]}`
  if (rest.length === 1) return nicheHub

  if (rest[1] === 'tool' && rest.length === 3) {
    const tool =
      data.tools.find((t) => t.nicheId === niche.id && matches(t.slug, rest[2], locale, target)) ??
      data.tools.find((t) => matches(t.slug, rest[2], locale, target))
    return tool ? toolPath(target, data, tool) : null
  }

  if (rest[1] === 'blog') {
    const blogHub = `${nicheHub}/blog`
    if (rest.length === 2) return blogHub
    const article = `${blogHub}/${rest.slice(2).join('/')}`
    return data.blogPaths.includes(article) ? encodeURI(article) : null
  }

  return null
}
