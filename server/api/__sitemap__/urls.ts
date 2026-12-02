import { defineSitemapEventHandler } from '#imports'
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

const collectionByLocale: Record<Locale, 'blog_ptbr' | 'blog_es' | 'blog_en'> = {
  'pt-br': 'blog_ptbr',
  es: 'blog_es',
  en: 'blog_en',
}

function alternativesFor(pathByLocale: Record<Locale, string>) {
  return locales.map((locale) => ({
    hreflang: hreflangByLocale[locale],
    href: pathByLocale[locale],
  }))
}

export default defineSitemapEventHandler(async (event) => {
  const urls: SitemapUrlInput[] = []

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
        urls.push({
          loc: toolPathByLocale[locale],
          alternatives: alternativesFor(toolPathByLocale),
        })
      }
    }
  }

  for (const locale of locales) {
    const articles = await queryCollection(event, collectionByLocale[locale]).all()
    for (const article of articles) {
      urls.push({ loc: article.path })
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
      urls.push({ loc: `/${locale}/${page.path.split('/').pop()}` })
    }
  }

  return urls
})
