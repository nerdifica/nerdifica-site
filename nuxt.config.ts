import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { createJiti } from 'jiti'
import { contentPathFromFile } from './server/lib/content-path'

const dirsIn = (path: string) =>
  readdirSync(path).filter((name) => statSync(join(path, name)).isDirectory())

// Niche/tool configs are discovered via `import.meta.glob` for the Vue app (see
// `app/composables/useNiches.ts`), a Vite-only macro that isn't available inside Nitro
// server routes. This mirrors that same discovery at build time using jiti (the same
// loader Nuxt itself uses for `nuxt.config.ts`) and bakes the result into a virtual
// module (`#niches-sitemap-data`) that the sitemap server route can import directly.
async function buildNichesSitemapData() {
  const jiti = createJiti(import.meta.url)
  const nichesDir = fileURLToPath(new URL('./app/niches', import.meta.url))

  const niches: unknown[] = []
  const tools: unknown[] = []

  for (const nicheDir of dirsIn(nichesDir)) {
    niches.push(
      await jiti.import(join(nichesDir, nicheDir, 'niche.config.ts'), { default: true })
    )

    const toolsDir = join(nichesDir, nicheDir, 'tools')
    for (const toolDir of dirsIn(toolsDir)) {
      const { component: _component, ...tool } = (await jiti.import(
        join(toolsDir, toolDir, 'index.ts'),
        { default: true }
      )) as Record<string, unknown>
      tools.push(tool)
    }
  }

  return { niches, tools, ...ptBrContentPaths() }
}

// URL paths of the pt-br content the redirect middleware can map old /es and /en URLs to:
// articles (content/pt-br/<niche>/blog/**) and pages outside the niches (institutional pages,
// served at /pt-br/<slug>, and authors at /pt-br/autor/<slug>). Paths follow @nuxt/content's rules.
function ptBrContentPaths() {
  const contentDir = fileURLToPath(new URL('./content/pt-br', import.meta.url))
  const files = readdirSync(contentDir, { recursive: true, encoding: 'utf8' })
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => file.endsWith('.md'))

  const blogPaths: string[] = []
  const staticPaths: string[] = []
  for (const file of files) {
    const path = contentPathFromFile(file)
    const [section, kind] = path.split('/')
    if (kind === 'blog') blogPaths.push(`/pt-br/${path}`)
    else if (section === 'institucional') staticPaths.push(`/pt-br/${path.split('/').pop()}`)
    else if (section === 'autor') staticPaths.push(`/pt-br/${path}`)
  }
  return { blogPaths, staticPaths }
}

// Locales that are live. Spanish and English translations stay in the code base (i18n/locales,
// per-niche/tool configs) but are switched off: they are not routed, not in the sitemap, have no
// hreflang, and /es and /en URLs answer 301 to their pt-br equivalent, or 404 without one (see
// server/middleware/disabled-locale-redirect.ts). Build-time switch, e.g.
// NUXT_ENABLED_LOCALES=pt-br,es to bring Spanish back once it has reviewed content.
const ALL_LOCALES = [
  { code: 'pt-br', language: 'pt-BR', name: 'Português', file: 'pt-br.json' },
  { code: 'es', language: 'es-ES', name: 'Español', file: 'es.json' },
  { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
]
const requestedLocales = (process.env.NUXT_ENABLED_LOCALES || 'pt-br')
  .split(',')
  .map((code) => code.trim())
  .filter(Boolean)
const enabledLocales = ALL_LOCALES.filter(
  (locale) => locale.code === 'pt-br' || requestedLocales.includes(locale.code)
)

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  hooks: {
    'nitro:config': async (nitroConfig) => {
      const { niches, tools, blogPaths, staticPaths } = await buildNichesSitemapData()
      nitroConfig.virtual ||= {}
      nitroConfig.virtual['#niches-sitemap-data'] = () =>
        `export const niches = ${JSON.stringify(niches)}\nexport const tools = ${JSON.stringify(tools)}\nexport const enabledLocales = ${JSON.stringify(enabledLocales.map((l) => l.code))}\nexport const blogPaths = ${JSON.stringify(blogPaths)}\nexport const staticPaths = ${JSON.stringify(staticPaths)}\n`
    },
  },

  modules: ['@nuxtjs/i18n', '@nuxt/content', '@nuxtjs/seo', '@nuxt/icon'],

  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },

  app: {
    head: {
      // Dark-only site: no color-mode module, no light theme, no theme flash.
      meta: [
        { name: 'theme-color', content: '#0e0e11' },
        { name: 'color-scheme', content: 'dark' },
      ],
      link: [
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com',
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@600;700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap',
        },
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
      ],
    },
  },

  icon: {
    // Emit the icon CSS inside Tailwind's base layer so size utilities (h-6 w-6, ...) win over
    // the default 1em box.
    cssLayer: 'base',
  },

  site: {
    url: 'https://nerdifica.com',
    name: 'Nerdifica',
  },

  sitemap: {
    sources: ['/api/__sitemap__/urls'],
  },

  // With a single live locale, / is permanently /pt-br: answer 301 instead of the i18n module's
  // 302 (detectBrowserLanguage), so search engines move the root's signals to /pt-br. With more
  // than one locale the root goes back to the language-detecting redirect.
  routeRules:
    enabledLocales.length === 1
      ? { '/': { redirect: { to: `/${enabledLocales[0]!.code}`, statusCode: 301 } } }
      : {},

  // Not used: the share image is a static file (app/app.vue). Turning the module off removes the
  // /_og/* render endpoints and the signing secret it would otherwise bake into the server bundle.
  ogImage: { enabled: false },

  // Runtime SQLite database of Nuxt Content lives in /tmp, so the container's app directory can
  // be read-only (docker-compose mounts a tmpfs there).
  content: {
    database: { type: 'sqlite', filename: '/tmp/contents.sqlite' },
  },

  i18n: {
    baseUrl: 'https://nerdifica.com',
    experimental: { strictSeo: true },
    locales: enabledLocales,
    defaultLocale: 'pt-br',
    strategy: 'prefix',
    // Same behaviour as the defaults, but the language cookie is HTTPS-only.
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      redirectOn: 'root',
      cookieSecure: true,
    },
  },

  runtimeConfig: {
    // Script CSP mode (server/plugins/csp.ts): 'report-only' (default), 'enforce' or 'off'.
    // Private; overridable at runtime by NUXT_CSP_MODE without a rebuild.
    csp: {
      mode: process.env.NUXT_CSP_MODE || 'report-only',
    },
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:8000',
      // GA4 measurement ID (G-XXXXXXXXXX). Empty = no Google Analytics script and no cookies.
      gaId: process.env.NUXT_PUBLIC_GA_ID || '',
      // Consent Mode default outside the EEA/UK/CH ('denied' or 'granted'); EEA/UK/CH is always
      // denied. 'denied' is the conservative choice until a CMP/lawyer decides for Brazil (LGPD).
      gaConsentRest: process.env.NUXT_PUBLIC_GA_CONSENT_REST || 'denied',
      // AdSense publisher ID (ca-pub-XXXXXXXXXXXXXXXX). Overridable at runtime by
      // NUXT_PUBLIC_ADSENSE_ID (same name as at build time). Empty = no AdSense script, ads.txt 404.
      adsenseId: process.env.NUXT_PUBLIC_ADSENSE_ID || '',
      // Numeric AdSense ad-unit IDs per named slot (see AdSlot.vue); empty = slot renders nothing.
      // Keys are camelCase so the runtime env names are valid shell names:
      // NUXT_PUBLIC_ADSENSE_SLOTS_HOME_BOTTOM / _NICHE_BOTTOM / _TOOL_BOTTOM / _BLOG_BOTTOM.
      adsenseSlots: {
        homeBottom: process.env.NUXT_PUBLIC_ADSENSE_SLOTS_HOME_BOTTOM || '',
        nicheBottom: process.env.NUXT_PUBLIC_ADSENSE_SLOTS_NICHE_BOTTOM || '',
        toolBottom: process.env.NUXT_PUBLIC_ADSENSE_SLOTS_TOOL_BOTTOM || '',
        blogBottom: process.env.NUXT_PUBLIC_ADSENSE_SLOTS_BLOG_BOTTOM || '',
      },
    },
  },
})