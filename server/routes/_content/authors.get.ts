import { queryCollection } from '@nuxt/content/server'
import { contentCollections } from '../../lib/content-collections'
import { setContentHeaders } from '../../lib/content-headers'
import { parseLocale } from '../../lib/content-params'

// Author cards of the about page: ?locale=pt-br
export default defineEventHandler(async (event) => {
  const locale = parseLocale(getQuery(event).locale)
  if (!locale) throw createError({ statusCode: 400, statusMessage: 'Invalid parameters' })

  const authors = await queryCollection(event, contentCollections.authors[locale])
    .select('path', 'name', 'role', 'description', 'image')
    .order('name', 'ASC')
    .all()
  setContentHeaders(event)
  return authors
})
