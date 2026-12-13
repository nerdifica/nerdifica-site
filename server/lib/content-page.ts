import { queryCollection } from '@nuxt/content/server'
import type { H3Event } from 'h3'
import type { Locale } from '~/types/niche'
import { contentCollections } from './content-collections'
import { setContentHeaders } from './content-headers'
import { parsePagePath } from './content-params'

/** Who signs an article or guide: the fields of the byline and of the bio box. */
async function findAuthor(event: H3Event, locale: Locale, slug: string) {
  return queryCollection(event, contentCollections.authors[locale])
    .select('path', 'name', 'role', 'description', 'image')
    .path(`/${locale}/autor/${slug}`)
    .first()
}

// Each route answers 200 with `page: null` when ?path= has no content: the page component decides
// (404 for an article, "no guide yet" for a tool), and a failed request stays distinguishable.

/** Article or guide plus its author in one answer, which saves the browser a second round trip. */
export async function signedPage<T extends 'blog_ptbr' | 'guides_ptbr'>(
  event: H3Event,
  collections: Record<Locale, T>
) {
  const target = parsePagePath(getQuery(event).path)
  const page = target
    ? await queryCollection(event, collections[target.locale]).path(target.path).first()
    : null
  const author = target && page?.author ? await findAuthor(event, target.locale, page.author) : null
  setContentHeaders(event)
  return { page, author }
}

export async function plainPage<T extends 'authors_ptbr' | 'institutional_ptbr'>(
  event: H3Event,
  collections: Record<Locale, T>
) {
  const target = parsePagePath(getQuery(event).path)
  const page = target
    ? await queryCollection(event, collections[target.locale]).path(target.path).first()
    : null
  setContentHeaders(event)
  return { page }
}
