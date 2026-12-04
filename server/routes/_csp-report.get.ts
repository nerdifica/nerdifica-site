// The report endpoint only takes POST; answering here keeps GETs out of the Vue router.
export default defineEventHandler((event) => {
  setResponseHeader(event, 'Allow', 'POST')
  setResponseHeader(event, 'Cache-Control', 'no-store')
  throw createError({ statusCode: 405, statusMessage: 'Method Not Allowed' })
})
