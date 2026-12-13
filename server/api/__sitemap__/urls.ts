import { queryCollection } from '@nuxt/content/server'
import { defineSitemapEventHandler } from '#sitemap/server'
import { enabledLocales, niches, tools } from '#niches-sitemap-data'
import type { SitemapUrlInput } from '@nuxtjs/sitemap'
import type { Locale } from '~/types/niche'

// Only live locales go into the sitemap/hreflang; es/en are switched off (nuxt.config.ts).
const locales = (['pt-br', 'es', 'en'] as Locale[]).filter((locale) => enabledLocales.includes(locale))
const hreflangByLocale: Record<Locale, string> = {
  'pt-br': 'pt-BR',
  es: 'es-ES',
  en: 'en-US',
}

const authorsByLocale: Record<Locale, 'authors_ptbr' | 'authors_es' | 'authors_en'> = {
  'pt-br': 'authors_ptbr',
  es: 'authors_es',
  en: 'authors_en',
}

const institutionalByLocale: Record<
  Locale,
  'institutional_ptbr' | 'institutional_es' | 'institutional_en'
> = {
  'pt-br': 'institutional_ptbr',
  es: 'institutional_es',
  en: 'institutional_en',
}

const guidesByLocale: Record<Locale, 'guides_ptbr' | 'guides_es' | 'guides_en'> = {
  'pt-br': 'guides_ptbr',
  es: 'guides_es',
  en: 'guides_en',
}

const collectionByLocale: Record<Locale, 'blog_ptbr' | 'blog_es' | 'blog_en'> = {
  'pt-br': 'blog_ptbr',
  es: 'blog_es',
  en: 'blog_en',
}

// One entry per live locale (its sitemap hreflang, e.g. pt-BR) plus x-default on the pt-br URL.
// The pages' <head> also emits the bare language ("pt"); the sitemap does not need to repeat it.
function alternativesFor(pathByLocale: Record<Locale, string>) {
  return [
    ...locales.map((locale) => ({
      hreflang: hreflangByLocale[locale],
      href: pathByLocale[locale],
    })),
    { hreflang: 'x-default', href: pathByLocale['pt-br'] },
  ]
}

export default defineSitemapEventHandler(async (event) => {
  const urls: SitemapUrlInput[] = []

  // A tool page's content is its guide (content/<locale>/<niche>/tools/<tool>.md): its
  // updatedAt, when set, is the page's lastmod.
  const guideUpdatedAt = new Map<string, string>()
  for (const locale of locales) {
    for (const guide of await queryCollection(event, guidesByLocale[locale]).all()) {
      if (guide.updatedAt) guideUpdatedAt.set(guide.path, guide.updatedAt)
    }
  }

  for (const niche of niches) {
    const nichePathByLocale = Object.fromEntries(
      locales.map((locale) => [locale, `/${locale}/${niche.slug[locale]}`])
    ) as Record<Locale, string>

    for (const locale of locales) {
      urls.push({
        loc: nichePathByLocale[locale],
        alternatives: alternativesFor(nichePathByLocale),
      })
    }

    const blogPathByLocale = Object.fromEntries(
      locales.map((locale) => [locale, `${nichePathByLocale[locale]}/blog`])
    ) as Record<Locale, string>
    for (const locale of locales) {
      urls.push({ loc: blogPathByLocale[locale], alternatives: alternativesFor(blogPathByLocale) })
    }

    for (const tool of tools.filter((t) => t.nicheId === niche.id)) {
      const toolPathByLocale = Object.fromEntries(
        locales.map((locale) => [
          locale,
          `/${locale}/${niche.slug[locale]}/tool/${tool.slug[locale]}`,
        ])
      ) as Record<Locale, string>

      for (const locale of locales) {
        const lastmod = guideUpdatedAt.get(
          `/${locale}/${niche.slug[locale]}/tools/${tool.slug[locale]}`
        )
        urls.push({
          loc: toolPathByLocale[locale],
          alternatives: alternativesFor(toolPathByLocale),
          ...(lastmod && { lastmod }),
        })
      }
    }
  }

  for (const locale of locales) {
    const articles = await queryCollection(event, collectionByLocale[locale]).all()
    for (const article of articles) {
      urls.push({ loc: article.path, lastmod: article.updatedAt ?? article.publishedAt })
    }
  }

  for (const locale of locales) {
    const authors = await queryCollection(event, authorsByLocale[locale]).all()
    for (const author of authors) {
      urls.push({ loc: author.path })
    }
  }

  // Institutional pages live at /<locale>/<slug>; the file is content/<locale>/institucional/<slug>.md.
  for (const locale of locales) {
    const pages = await queryCollection(event, institutionalByLocale[locale]).all()
    for (const page of pages) {
      urls.push({
        loc: `/${locale}/${page.path.split('/').pop()}`,
        ...(page.updatedAt && { lastmod: page.updatedAt }),
      })
    }
  }

  return urls
})
