import type { Locale } from '~/types/niche'

// Nuxt Content collection of each kind of page, per locale (see content.config.ts). The locales of
// a kind share one schema, so all are typed as the pt-br collection: a union of the three would
// make Nuxt Content's inferred types collapse into "any collection".
const perLocale = <T extends string>(ptBr: T, es: string, en: string) =>
  ({ 'pt-br': ptBr, es, en }) as Record<Locale, T>

export const contentCollections = {
  blog: perLocale('blog_ptbr', 'blog_es', 'blog_en'),
  guides: perLocale('guides_ptbr', 'guides_es', 'guides_en'),
  authors: perLocale('authors_ptbr', 'authors_es', 'authors_en'),
  institutional: perLocale('institutional_ptbr', 'institutional_es', 'institutional_en'),
}
