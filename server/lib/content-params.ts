// Validation of the query string of the /_content/* routes (no Nuxt runtime, unit-tested).
// Only these shapes reach Nuxt Content: the browser never sends SQL or a collection name.
import type { Locale } from '~/types/niche'

export const CONTENT_LOCALES = ['pt-br', 'es', 'en'] as const satisfies readonly Locale[]

export const MAX_ARTICLES = 50

type Query = Record<string, unknown>

const SLUG = /^[a-z0-9-]{1,64}$/
const PAGE_PATH = /^\/(pt-br|es|en)(?:\/[\w.-]+)+\/?$/

export function parseLocale(value: unknown): Locale | null {
  return CONTENT_LOCALES.find((locale) => locale === value) ?? null
}

export interface ArticlesParams {
  locale: Locale
  niche?: string
  author?: string
  limit?: number
}

/** Null when any parameter is malformed (the route answers 400). */
export function parseArticlesParams(query: Query): ArticlesParams | null {
  const locale = parseLocale(query.locale)
  if (!locale) return null
  const params: ArticlesParams = { locale }

  for (const field of ['niche', 'author'] as const) {
    const value = query[field]
    if (value === undefined) continue
    if (typeof value !== 'string' || !SLUG.test(value)) return null
    params[field] = value
  }

  if (query.limit !== undefined) {
    if (typeof query.limit !== 'string' || !/^\d{1,3}$/.test(query.limit)) return null
    const limit = Number(query.limit)
    if (limit < 1 || limit > MAX_ARTICLES) return null
    params.limit = limit
  }
  return params
}

/** Null when the path can't be a content path; the caller treats it like a page that doesn't exist. */
export function parsePagePath(value: unknown): { locale: Locale; path: string } | null {
  if (typeof value !== 'string' || value.length > 300) return null
  const match = PAGE_PATH.exec(value)
  return match ? { locale: match[1] as Locale, path: value } : null
}
