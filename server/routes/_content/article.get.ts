import { contentCollections } from '../../lib/content-collections'
import { signedPage } from '../../lib/content-page'

// ?path=/pt-br/financas/blog/<slug>
export default defineEventHandler((event) => signedPage(event, contentCollections.blog))
