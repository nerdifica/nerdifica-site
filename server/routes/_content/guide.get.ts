import { contentCollections } from '../../lib/content-collections'
import { signedPage } from '../../lib/content-page'

// ?path=/pt-br/financas/tools/<tool-slug>
export default defineEventHandler((event) => signedPage(event, contentCollections.guides))
