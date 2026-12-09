// F0.12: one GA4 page_view per route. The inline script (app.vue) configures GA4 with
// send_page_view:false, so the first page and every client-side navigation are sent here, once.
//
// GA4 PROPERTY SETTING (owner): in Admin > Data streams > (web stream) > Enhanced measurement >
// gear icon > Page views > Advanced settings, TURN OFF "Page changes based on browser history
// events". Otherwise GA4 also counts history.pushState navigations and every SPA route is
// counted twice (this manual page_view plus the automatic one).
export default defineNuxtPlugin((nuxtApp) => {
  const { gaId } = useRuntimeConfig().public
  if (!isValidGaId(gaId)) return

  nuxtApp.hook('page:finish', () => {
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag
    // Never send the fragment (#...) to Google: `set` makes it the default for every later hit
    // (engagement, scroll...), not only for this page_view.
    const location = pageLocation(window.location.href)
    gtag?.('set', { page_location: location })
    gtag?.('event', 'page_view', {
      page_title: document.title,
      page_location: location,
      page_path: window.location.pathname,
    })
  })
})
