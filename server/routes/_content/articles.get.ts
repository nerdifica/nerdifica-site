import { queryCollection } from '@nuxt/content/server'
import { contentCollections } from '../../lib/content-collections'
import { setContentHeaders } from '../../lib/content-headers'
import { parseArticlesParams } from '../../lib/content-params'

// Article cards, newest first: ?locale=pt-br[&niche=financas][&author=nerdifica][&limit=6]
export default defineEventHandler(async (event) => {
  const params = parseArticlesParams(getQuery(event))
  if (!params) throw createError({ statusCode: 400, statusMessage: 'Invalid parameters' })

  const query = queryCollection(event, contentCollections.blog[params.locale])
    .order('publishedAt', 'DESC')
    .select('path', 'title', 'description', 'niche')
  if (params.niche) query.where('niche', '=', params.niche)
  if (params.author) query.where('author', '=', params.author)
  if (params.limit) query.limit(params.limit)

  const articles = await query.all()
  setContentHeaders(event)
  return articles
})
