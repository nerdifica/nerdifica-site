import { contentCollections } from '../../lib/content-collections'
import { plainPage } from '../../lib/content-page'

// ?path=/pt-br/institucional/<slug>
export default defineEventHandler((event) => plainPage(event, contentCollections.institutional))
