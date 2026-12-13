import type { Locale } from '~/types/niche'

// Content for pages and components, always read through the /_content/* server routes.
// Never call queryCollection() in app/: on a client-side navigation it makes the browser download
// SQLite compiled to WebAssembly (865 KB) plus a dump of the collection before the page can change,
// and an enforced script CSP blocks it (scripts/no-client-content-query.test.mjs checks this).

const intlLocale: Record<Locale, string> = { 'pt-br': 'pt-BR', es: 'es-ES', en: 'en-US' }

/** Article cards of the current locale, newest first. */
export function useArticles(filter: { niche?: string; author?: string; limit?: number } = {}) {
  const { locale } = useI18n()
  return useAsyncData(
    () => `articles-${locale.value}-${JSON.stringify(filter)}`,
    () => $fetch('/_content/articles', { query: { locale: locale.value, ...filter } })
  )
}

/** Author cards of the current locale, by name. */
export function useAuthors() {
  const { locale } = useI18n()
  return useAsyncData(
    () => `authors-${locale.value}`,
    () => $fetch('/_content/authors', { query: { locale: locale.value } })
  )
}

/** Article and its author. `path` is the content path, e.g. /pt-br/financas/blog/<slug>. */
export function useArticle(path: string) {
  return useAsyncData(`article-${path}`, () => $fetch('/_content/article', { query: { path } }))
}

/** Tool guide and its author, e.g. /pt-br/financas/tools/<tool-slug>. */
export function useGuide(path: string) {
  return useAsyncData(`guide-${path}`, () => $fetch('/_content/guide', { query: { path } }))
}

/** Author page, e.g. /pt-br/autor/<slug>. */
export function useAuthor(path: string) {
  return useAsyncData(`author-${path}`, () => $fetch('/_content/author', { query: { path } }))
}

/** About, contact, privacy or terms, e.g. /pt-br/institucional/<slug>. */
export function useInstitutionalPage(path: string) {
  return useAsyncData(`institutional-${path}`, () =>
    $fetch('/_content/institutional', { query: { path } })
  )
}

/**
 * Error to throw when a page came back without content: 404 if it does not exist, or the request's
 * own failure (offline, 429, 5xx), which must not read as "not found".
 */
export function contentError(
  requestError: { statusCode?: number } | null | undefined,
  notFoundMessage: string
) {
  return requestError
    ? createError({
        statusCode: requestError.statusCode || 503,
        statusMessage: 'Content unavailable',
        fatal: true,
      })
    : createError({ statusCode: 404, statusMessage: notFoundMessage })
}

/** Formats plain ISO days (YYYY-MM-DD) in UTC, so SSR and client always agree. */
export function useFormatDate() {
  const { locale } = useI18n()
  return (iso: string) =>
    new Intl.DateTimeFormat(intlLocale[locale.value as Locale], {
      dateStyle: 'long',
      timeZone: 'UTC',
    }).format(new Date(`${iso}T00:00:00Z`))
}
