export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  // Accepts "pub-123", "ca-pub-123" or just the digits; ads.txt wants "pub-<digits>".
  const raw = String(config.public.adsensePublisherId ?? '')
    .trim()
    .replace(/^ca-/, '')
  const digits = raw.replace(/^pub-/, '')
  if (!/^\d+$/.test(digits)) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return `google.com, pub-${digits}, DIRECT, f08c47fec0942fa0`
})
