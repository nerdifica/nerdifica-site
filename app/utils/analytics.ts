// GA4 + Google Consent Mode v2 helpers (F0.12). Nothing here runs unless `public.gaId` is set.

export type ConsentKey = 'ad_storage' | 'ad_user_data' | 'ad_personalization' | 'analytics_storage'
export type ConsentValue = 'granted' | 'denied'

export const CONSENT_KEYS: ConsentKey[] = [
  'ad_storage',
  'ad_user_data',
  'ad_personalization',
  'analytics_storage',
]

// EEA (EU 27 + IS, LI, NO), United Kingdom and Switzerland: ISO 3166-1 alpha-2 codes, as the
// `region` parameter of `gtag('consent', 'default', ...)` expects.
export const CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV',
  'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
]

// GA4 measurement IDs look like G-XXXXXXXXXX. Validated because the ID is inlined into a script.
export const isValidGaId = (id: unknown): id is string =>
  typeof id === 'string' && /^G-[A-Z0-9]{4,20}$/.test(id)

/**
 * URL sent to GA4 as page_location: the address without the fragment (`#...`). The fragment never
 * reaches our server and may carry data meant only for the visitor (e.g. a secret-santa pair in a
 * share link), so it must not reach Google either. Query strings are kept (UTM parameters).
 */
export const pageLocation = (href: string): string => {
  const hash = href.indexOf('#')
  return hash === -1 ? href : href.slice(0, hash)
}

const allKeys = (value: ConsentValue) =>
  Object.fromEntries(CONSENT_KEYS.map((key) => [key, value])) as Record<ConsentKey, ConsentValue>

/**
 * Inline script placed in <head>: defines gtag(), sets the consent defaults,
 * configures GA4 with the automatic page_view turned off, and finally loads gtag.js (the client plugin sends one
 * page_view per route, including the first, so nothing is counted twice).
 *
 * - EEA/UK/CH: everything `denied` until the CMP says otherwise.
 * - Rest of the world (incl. Brazil): `restDefault`, `denied` unless the owner opts in.
 */
export function buildConsentScript(gaId: string, restDefault: ConsentValue = 'denied') {
  return [
    'window.dataLayer=window.dataLayer||[];',
    'function gtag(){dataLayer.push(arguments);}',
    `gtag('consent','default',${JSON.stringify({
      ...allKeys('denied'),
      region: CONSENT_REGIONS,
      wait_for_update: 500,
    })});`,
    `gtag('consent','default',${JSON.stringify({ ...allKeys(restDefault), wait_for_update: 500 })});`,
    "gtag('set','ads_data_redaction',true);",
    "gtag('js',new Date());",
    // page_location without the fragment from the very first hit (see pageLocation()).
    `gtag('config','${gaId}',{send_page_view:false,page_location:location.href.split('#')[0]});`,
    `var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${gaId}';document.head.appendChild(s);`,
  ].join('\n')
}

/**
 * Pushes a consent update (e.g. from a CMP callback). Google's own CMP (Privacy & messaging)
 * already calls gtag('consent','update') itself; use this only for a custom banner.
 */
export function updateConsent(update: Partial<Record<ConsentKey, ConsentValue>>) {
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag
  gtag?.('consent', 'update', update)
}
