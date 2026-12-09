#!/usr/bin/env node
// Acceptance check for the AdSense "Phase 0" tasks (F0.x).
// Usage: node scripts/adsense-phase0-check.mjs [baseUrl] [--allow-placeholders] [CHECK_ID ...]
//   (baseUrl default http://localhost:3000)
//
// Optional env (give the script the SAME values the server was started with; the server reads
// them at runtime, no rebuild needed):
//   NUXT_PUBLIC_ADSENSE_ID                  makes the ads.txt / AdSense-script checks stricter
//   NUXT_PUBLIC_ADSENSE_SLOTS_<KEY>         KEY = HOME_BOTTOM | NICHE_BOTTOM | TOOL_BOTTOM | BLOG_BOTTOM
//   NUXT_PUBLIC_GA_ID, NUXT_PUBLIC_GA_CONSENT_REST   GA4 / Consent Mode checks
//
// PLACEHOLDERS is the "ready to merge" gate: it fails while any page still shows a draft
// marker ([SEU NOME], [SUA BIO], [CIDADE/UF], [DATA DE VIGÊNCIA], [PRAZO DE RETENÇÃO ...], with or
// without brackets). `--allow-placeholders` (or ALLOW_PLACEHOLDERS=1) downgrades it to a warning
// for development.
//
// To add a check for a new task: push an entry to CHECKS with the F0.x id. `run(ctx)` returns
// nothing on success and throws an Error (message = what is wrong) on failure. It may return
// { warnings: [...] } to pass with warnings (printed as WARN, they do not fail the run).
//
// Content minimums (words in <main>: tools, articles) and the temporary exceptions live in
// scripts/content-minimums.mjs; the repeated-content rule (A01-DUP) in scripts/content-overlap.mjs.
// ctx helpers: ctx.base, ctx.urls (all sitemap paths), ctx.get(path, opts), ctx.html(path).

import {
  ARTICLE_WORD_EXCEPTIONS,
  MIN_WORDS,
  OVERLAP_EXCEPTIONS,
  checkArticleWords,
  countWords,
  mainText,
} from './content-minimums.mjs'
import { OVERLAP, checkOverlap, extractPage } from './content-overlap.mjs'

const ARGS = process.argv.slice(2)
const ALLOW_PLACEHOLDERS =
  ARGS.includes('--allow-placeholders') || /^(1|true)$/i.test(process.env.ALLOW_PLACEHOLDERS || '')
const POSITIONAL = ARGS.filter((a) => !a.startsWith('--'))
const BASE = (POSITIONAL[0] || process.env.CHECK_BASE_URL || 'http://localhost:3000').replace(
  /\/$/,
  ''
)
const EXPECTED_ADS_ID = process.env.NUXT_PUBLIC_ADSENSE_ID || ''
// Same value the server was started with (NUXT_PUBLIC_GA_ID); empty = analytics must be off.
const EXPECTED_GA_ID = process.env.NUXT_PUBLIC_GA_ID || ''
const EXPECTED_GA_REST = process.env.NUXT_PUBLIC_GA_CONSENT_REST === 'granted' ? 'granted' : 'denied'
const SLOT_ENVS = Object.entries(process.env).filter(
  ([k, v]) => k.startsWith('NUXT_PUBLIC_ADSENSE_SLOTS_') && /^\d+$/.test(v || '')
)

const cache = new Map()

async function get(path, { redirect = 'manual', accept = 'text/html' } = {}) {
  const key = `${redirect}|${accept}|${path}`
  if (!cache.has(key)) {
    cache.set(
      key,
      fetch(`${BASE}${path}`, { redirect, headers: { accept } }).then(async (res) => ({
        status: res.status,
        location: res.headers.get('location'),
        body: await res.text(),
      }))
    )
  }
  return cache.get(key)
}

async function html(path) {
  const res = await get(path)
  if (res.status !== 200) throw new Error(`${path} respondeu ${res.status}, esperado 200`)
  return res.body
}

const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
const pathOf = (u) => {
  try {
    const url = new URL(u, BASE)
    return url.pathname + url.search
  } catch {
    return u
  }
}

// Reads sitemap_index.xml -> every child sitemap -> every <loc>. Returns paths.
async function readSitemap() {
  const index = await get('/sitemap_index.xml')
  if (index.status !== 200) throw new Error(`/sitemap_index.xml respondeu ${index.status}`)
  const children = locs(index.body).map(pathOf)
  const urls = []
  for (const child of children) {
    const res = await get(child)
    if (res.status !== 200) throw new Error(`${child} respondeu ${res.status}`)
    urls.push(...locs(res.body).map(pathOf))
  }
  return { children, urls: [...new Set(urls)] }
}

const fail = (msg) => {
  throw new Error(msg)
}
const list = (items) => items.slice(0, 5).join(', ') + (items.length > 5 ? ', ...' : '')


// --- helpers for F0.6 / F0.8 / F0.9 -------------------------------------------------------
const isTool = (u) => /^\/pt-br\/[^/]+\/tool\/[^/]+$/.test(u)
const isArticle = (u) => /^\/pt-br\/[^/]+\/blog\/.+/.test(u)
const INSTITUTIONAL = ['sobre', 'contato', 'privacidade', 'termos']
const isNicheHub = (u) => /^\/pt-br\/(?!autor$)[^/]+$/.test(u) && !INSTITUTIONAL.includes(u.split('/')[2])

function jsonLdNodes(body) {
  const nodes = []
  for (const m of body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1])
      const arr = Array.isArray(data) ? data : data['@graph'] ? data['@graph'] : [data]
      nodes.push(...arr)
    } catch {
      /* ignore invalid JSON here; other checks would notice */
    }
  }
  return nodes
}
const hasType = (node, type) => [].concat(node['@type'] || []).includes(type)

const CHECKS = [
  {
    id: 'F0.1',
    name: 'Nenhuma página do sitemap mostra placeholder "Ad slot" nem <ins> sem publisher ID',
    async run(ctx) {
      if (!ctx.urls.length) fail('sitemap vazio')
      const bad = []
      for (const url of ctx.urls) {
        const body = await html(url)
        const noSlots = !EXPECTED_ADS_ID || !SLOT_ENVS.length // no publisher ID, or ID without slot
        if (/Ad slot/i.test(body)) bad.push(`${url} (texto "Ad slot")`)
        else if (noSlots && /class="adsbygoogle/.test(body)) bad.push(`${url} (<ins> sem ID de publisher/slot)`)
        else if (noSlots && /data-slot=/.test(body)) bad.push(`${url} (wrapper data-slot sem ID de publisher/slot)`)
      }
      if (EXPECTED_ADS_ID && SLOT_ENVS.length) {
        const bodies = await Promise.all(['/pt-br', ...ctx.urls].map((u) => html(u)))
        for (const [key, id] of SLOT_ENVS)
          if (!bodies.some((b) => b.includes(`data-ad-slot="${id}"`)))
            bad.push(`${key}=${id} configurado em runtime mas nenhum <ins data-ad-slot="${id}"> no HTML`)
      }
      if (bad.length) fail(`${bad.length} página(s) com placeholder: ${list(bad)}`)
    },
  },
  {
    id: 'F0.2',
    name: '/ads.txt: 404 sem publisher ID; com ID, linha google.com correta',
    async run() {
      const res = await get('/ads.txt', { redirect: 'follow' })
      if (!EXPECTED_ADS_ID) {
        if (res.status !== 404) fail(`sem ID esperado 404, veio ${res.status}: ${res.body.trim()}`)
        return
      }
      // ads.txt wants pub-<digits>; the env may be ca-pub-<digits>, pub-<digits> or only digits
      const id = `pub-${EXPECTED_ADS_ID.replace(/^ca-/, '').replace(/^pub-/, '')}`
      const expected = `google.com, ${id}, DIRECT, f08c47fec0942fa0`
      if (res.status !== 200) fail(`com ID esperado 200, veio ${res.status}`)
      if (res.body.trim() !== expected) fail(`esperado "${expected}", veio "${res.body.trim()}"`)
      if (!/^google\.com, pub-\d+, DIRECT, f08c47fec0942fa0$/.test(res.body.trim()))
        fail('formato inválido (esperado pub-<dígitos>)')
    },
  },
  {
    id: 'F0.3',
    name: 'es/en fora do ar: sitemap, hreflang, 301 para o equivalente pt-br e 404 sem equivalente',
    async run(ctx) {
      const errors = []

      const index = (await get('/sitemap_index.xml')).body
      if (/es-ES|en-US/.test(index)) errors.push('sitemap_index ainda lista es-ES/en-US')
      for (const name of ['es-ES', 'en-US', 'es', 'en']) {
        const res = await get(`/__sitemap__/${name}.xml`)
        if (res.status === 200) errors.push(`/__sitemap__/${name}.xml ainda existe (200)`)
      }
      const esEnUrls = ctx.urls.filter((u) => /^\/(es|en)(\/|$)/.test(u))
      if (esEnUrls.length) errors.push(`sitemap contém ${esEnUrls.length} URL(s) es/en: ${list(esEnUrls)}`)

      const hreflangBad = []
      for (const url of ['/pt-br', ...ctx.urls]) {
        const body = await html(url)
        if (/hreflang="(es|en)(-[A-Za-z]+)?"/i.test(body)) hreflangBad.push(url)
        else if (/<link[^>]+rel="alternate"[^>]+href="[^"]*\/(es|en)(\/|")/.test(body))
          hreflangBad.push(url)
      }
      if (hreflangBad.length) errors.push(`hreflang es/en em: ${list(hreflangBad)}`)

      const redirects = [
        ['/es', '/pt-br'],
        ['/en', '/pt-br'],
        ['/es/', '/pt-br'],
        ['/es/finanzas', '/pt-br/financas'],
        ['/en/games', '/pt-br/jogos'],
        ['/es/finanzas/tool/calculadora-interes', '/pt-br/financas/tool/calculadora-juros'],
        ['/en/data-generator/tool/data-generator', '/pt-br/gerador-de-dados/tool/gerador-de-dados'],
        ['/es/juegos/blog', '/pt-br/jogos/blog'],
        ['/es/sobre', '/pt-br/sobre'],
      ]
      for (const [from, to] of redirects) {
        const res = await get(from)
        const target = res.location ? pathOf(res.location).replace(/\/$/, '') : null
        if (res.status !== 301) errors.push(`${from}: esperado 301, veio ${res.status}`)
        else if (target !== to) errors.push(`${from}: 301 para ${target}, esperado ${to}`)
      }

      // query string is preserved; look-alike prefixes are NOT locales and must not redirect
      for (const [from, to] of [
        ['/es/finanzas?utm_source=x&a=1', '/pt-br/financas?utm_source=x&a=1'],
        ['/en/games?ref=y', '/pt-br/jogos?ref=y'],
        ['/es?q=1', '/pt-br?q=1'],
      ]) {
        const res = await get(from)
        const target = res.location ? pathOf(res.location) : null
        if (res.status !== 301) errors.push(`${from}: esperado 301, veio ${res.status}`)
        else if (target !== to) errors.push(`${from}: 301 para ${target}, esperado ${to}`)
      }
      for (const from of ['/espanol', '/english', '/espanol/x', '/en-us', '/esx']) {
        const res = await get(from)
        if (res.status === 301 || res.status === 302 || res.location)
          errors.push(`${from}: não é locale, não deveria redirecionar (${res.status} -> ${res.location})`)
        if (res.status >= 500) errors.push(`${from}: ${res.status}`)
      }
      // es/en URLs without a pt-br equivalent answer 404, not a redirect to the home or a hub
      // (Google treats those as soft 404s; see server/lib/locale-redirect.ts). Malformed
      // percent-encoding has no equivalent either, and must never be a 5xx.
      for (const from of [
        '/es/juegos/blog/qualquer-coisa',
        '/en/pagina-inexistente',
        '/es/finanzas/tool/no-existe',
        '/es/%zz',
        '/en/%zz',
        '/es/%E0',
        '/en/finanzas/%zz',
        '/es/%',
        '/es/finanzas/tool/%zz',
      ]) {
        const res = await get(from)
        if (res.status !== 404) errors.push(`${from}: esperado 404, veio ${res.status} -> ${res.location}`)
      }
      for (const from of ['/pt-br/%zz', '/pt-br/%E0', '/pt-br/%', '/pt-br/financas/%zz', '/%zz']) {
        const res = await get(from)
        if (res.status >= 500) errors.push(`${from}: ${res.status} (esperado nunca 5xx)`)
      }

      if (errors.length) fail(errors.join(' | '))
    },
  },
  {
    id: 'F0.4',
    name: 'Artigos não emitem alternates/links para /es ou /en',
    async run(ctx) {
      const articles = ctx.urls.filter((u) => /\/blog\//.test(u))
      if (!articles.length) fail('nenhum artigo encontrado no sitemap')
      const bad = []
      for (const url of articles) {
        const body = await html(url)
        const langs = [...body.matchAll(/rel="alternate"[^>]*hreflang="([^"]+)"/g)].map((m) => m[1])
        const foreign = langs.some((l) => !['x-default', 'pt', 'pt-BR'].includes(l))
        if (foreign || /href="[^"]*\/(es|en)\//.test(body)) bad.push(url)
      }
      if (bad.length) fail(`alternates para es/en em: ${list(bad)}`)
    },
  },
  {
    id: 'F0.7',
    name: 'Gerador de dados posicionado como QA: sem frases de risco, aviso visível, nicho jogos corrigido',
    async run(ctx) {
      const errors = []
      const risky = [/passa em/i, /cpf v[aá]lido/i, /dados falsos/i, /dados fake/i]
      for (const url of ctx.urls) {
        const body = await html(url)
        for (const re of risky) if (re.test(body)) errors.push(`${url} contém ${re}`)
      }

      const tool = ctx.urls.find((u) => /\/gerador-de-dados\/tool\/gerador-de-dados$/.test(u))
      if (!tool) errors.push('página da ferramenta gerador-de-dados não está no sitemap')
      else {
        const body = await html(tool)
        const noDetails = body.replace(/<details[\s\S]*?<\/details>/g, '')
        const m = noDetails.match(/<[^>]+data-notice="tool-notice"[^>]*>([\s\S]*?)<\/(?:div|aside|p|section)>/)
        if (!m) errors.push('aviso visível (data-notice="tool-notice") ausente fora de <details>')
        else if (!/171/.test(m[1]) || !/307/.test(m[1]))
          errors.push('aviso não cita os arts. 171/307 do Código Penal')
      }

      const jogos = ctx.urls.find((u) => /^\/pt-br\/jogos$/.test(u))
      if (jogos) {
        const body = await html(jogos)
        if (/geradores? de dados/i.test(body)) errors.push('/pt-br/jogos ainda cita "geradores de dados"')
      } else errors.push('hub /pt-br/jogos não está no sitemap')

      if (errors.length) fail(errors.join(' | '))
    },
  },
  {
    id: 'F0.6',
    name: `Guia SSR em cada ferramenta (>= ${MIN_WORDS.tool} palavras em <main>) e aviso educativo em finanças`,
    async run(ctx) {
      const tools = ctx.urls.filter(isTool)
      if (tools.length < 3) fail(`esperava >= 3 ferramentas no sitemap, achei ${tools.length}`)
      const errors = []
      for (const url of tools) {
        const words = countWords(mainText(await html(url)))
        if (words < MIN_WORDS.tool) errors.push(`${url}: ${words} palavras (< ${MIN_WORDS.tool})`)
      }
      const finance = tools.filter((u) => /^\/pt-br\/financas\//.test(u))
      if (!finance.length) errors.push('nenhuma ferramenta de finanças no sitemap')
      const noticeOf = (body) =>
        (body.match(/<[^>]+data-notice="[^"]*"[^>]*>([\s\S]*?)<\/(?:div|aside|p|section)>/) || [])[1] || ''
      const articles = ctx.urls.filter((u) => isArticle(u) && /^\/pt-br\/financas\//.test(u))
      for (const url of [...finance, ...articles]) {
        const notice = noticeOf(await html(url))
        if (!/recomenda[çc][ãa]o de investimento/i.test(notice) || !/fontes oficiais/i.test(notice))
          errors.push(`${url}: aviso educativo de finanças ausente (precisa citar "recomendação de investimento" e "fontes oficiais")`)
      }
      if (errors.length) fail(errors.join(' | '))
    },
  },
  {
    id: 'A01',
    name: `Todo artigo pt-br com >= ${MIN_WORDS.article} palavras em <main> (exceções temporárias: ${ARTICLE_WORD_EXCEPTIONS.length})`,
    async run(ctx) {
      const urls = ctx.urls.filter(isArticle)
      if (!urls.length) fail('nenhum artigo no sitemap')
      const articles = []
      for (const url of urls) articles.push({ url, words: countWords(mainText(await html(url))) })
      const { errors, warnings } = checkArticleWords(articles)
      if (errors.length) fail([...errors, ...warnings.map((w) => `aviso: ${w}`)].join(' | '))
      return { warnings }
    },
  },
  {
    id: 'A01-DUP',
    name: `Sem texto repetido entre páginas (contenção <= ${OVERLAP.maxContainment * 100}%, bloco de ${OVERLAP.minBlockWords}+ palavras, FAQ, title/H1/description; exceções temporárias: ${OVERLAP_EXCEPTIONS.length})`,
    async run(ctx) {
      const pages = []
      for (const url of ctx.urls) pages.push(extractPage(url, await html(url)))
      const { errors, warnings } = checkOverlap(pages)
      if (errors.length) fail([...errors, ...warnings.map((w) => `aviso: ${w}`)].join('\n         '))
      return { warnings }
    },
  },
  {
    id: 'F0.8',
    name: 'Todo artigo mostra autor e data, tem JSON-LD Article com author; página de autor existe',
    async run(ctx) {
      const articles = ctx.urls.filter(isArticle)
      if (!articles.length) fail('nenhum artigo no sitemap')
      const errors = []
      let authorLink = null
      for (const url of articles) {
        const body = await html(url)
        const author = body.match(/<[^>]+data-article-author[^>]*>([\s\S]*?)<\/[a-z]+>/)
        if (!author || !author[1].replace(/<[^>]+>/g, '').trim()) errors.push(`${url}: autor visível ausente`)
        if (!/<time[^>]+datetime="\d{4}-\d{2}-\d{2}/.test(body)) errors.push(`${url}: <time datetime> ausente`)
        const nodes = jsonLdNodes(body)
        const article = nodes.find((n) => hasType(n, 'Article'))
        if (!article) errors.push(`${url}: JSON-LD Article ausente`)
        else {
          const a = [].concat(article.author || [])[0]
          const resolved = a && a['@id'] && !a.name ? nodes.find((n) => n['@id'] === a['@id']) : a
          if (!resolved || !resolved.name) errors.push(`${url}: Article sem author.name`)
          if (!article.datePublished) errors.push(`${url}: Article sem datePublished`)
        }
        const href = body.match(/href="(\/pt-br\/autor\/[^"#?]+)"/)
        if (!href) errors.push(`${url}: link para página de autor ausente`)
        else authorLink ||= href[1]
      }
      if (authorLink) {
        if (!ctx.urls.includes(authorLink)) errors.push(`${authorLink} não está no sitemap`)
        const res = await get(authorLink)
        if (res.status !== 200) errors.push(`${authorLink} respondeu ${res.status}`)
        else if (!/<h1[^>]*>[\s\S]*?\S[\s\S]*?<\/h1>/.test(res.body)) errors.push(`${authorLink} sem <h1>`)
      }
      if (errors.length) fail(errors.join(' | '))
    },
  },
  {
    id: 'F0.9',
    name: 'Listagem de artigos por nicho, hub com ferramentas e artigos, inlinks e BreadcrumbList',
    async run(ctx) {
      const errors = []
      const hubs = ctx.urls.filter(isNicheHub)
      const articles = ctx.urls.filter(isArticle)
      if (!hubs.length) fail('nenhum hub de nicho no sitemap')
      for (const hub of hubs) {
        const list = `${hub}/blog`
        if (!ctx.urls.includes(list)) errors.push(`${list} não está no sitemap`)
        const res = await get(list)
        if (res.status !== 200) errors.push(`${list} respondeu ${res.status}`)
        const hubBody = await html(hub)
        if (!hubBody.includes(`href="${list}"`)) errors.push(`${hub} não linka ${list}`)
        for (const u of ctx.urls.filter((x) => x.startsWith(`${hub}/tool/`)))
          if (!hubBody.includes(`href="${u}`)) errors.push(`${hub} não linka a ferramenta ${u}`)
        for (const u of articles.filter((x) => x.startsWith(`${hub}/blog/`)))
          if (res.status === 200 && !res.body.includes(`href="${u}"`)) errors.push(`${list} não lista ${u}`)
      }
      // every article needs an inlink from some page other than the home
      const others = ctx.urls.filter((u) => u !== '/pt-br')
      const bodies = await Promise.all(others.map((u) => get(u).then((r) => [u, r.body])))
      for (const article of articles) {
        const linkedBy = bodies.filter(([u, b]) => u !== article && b.includes(`href="${article}"`))
        if (!linkedBy.length) errors.push(`${article}: sem inlink além da home`)
      }
      // BreadcrumbList (JSON-LD) + visible breadcrumb on tools and articles
      for (const url of [...ctx.urls.filter(isTool), ...articles]) {
        const body = await html(url)
        const crumb = jsonLdNodes(body).find((n) => hasType(n, 'BreadcrumbList'))
        if (!crumb || !(crumb.itemListElement || []).length) errors.push(`${url}: JSON-LD BreadcrumbList ausente`)
        if (!/<nav[^>]+aria-label="Breadcrumb"/i.test(body)) errors.push(`${url}: breadcrumb visível ausente`)
      }
      if (errors.length) fail(errors.slice(0, 12).join(' | ') + (errors.length > 12 ? ` | (+${errors.length - 12})` : ''))
    },
  },
  {
    id: 'F0.5',
    name: 'Páginas institucionais (sobre, contato, privacidade, termos): 200, sitemap, rodapé, SEO e conteúdo da política',
    async run(ctx) {
      const errors = []
      const paths = INSTITUTIONAL.map((s) => `/pt-br/${s}`)
      for (const p of paths) {
        const res = await get(p)
        if (res.status !== 200) {
          errors.push(`${p} respondeu ${res.status}`)
          continue
        }
        if (!ctx.urls.includes(p)) errors.push(`${p} não está no sitemap`)
        const title = (res.body.match(/<title>([^<]*)<\/title>/) || [])[1]
        if (!title || !title.trim()) errors.push(`${p}: <title> ausente`)
        if (!/<meta[^>]+name="description"[^>]+content="[^"]{30,}"/.test(res.body))
          errors.push(`${p}: meta description ausente/curta`)
        if (!res.body.includes(`<link rel="canonical" href="https://nerdifica.com${p}">`))
          errors.push(`${p}: canonical incorreto`)
        if (!/<h1[^>]*>[\s\S]*?\S[\s\S]*?<\/h1>/.test(res.body)) errors.push(`${p}: sem <h1>`)
      }
      const noFooter = []
      for (const url of ctx.urls) {
        const footer = ((await html(url)).match(/<footer[\s\S]*?<\/footer>/) || [''])[0]
        const missing = paths.filter((p) => !footer.includes(`href="${p}"`))
        if (missing.length) noFooter.push(`${url} (falta ${missing.join(', ')})`)
      }
      if (noFooter.length) errors.push(`rodapé sem links em ${noFooter.length} página(s): ${list(noFooter)}`)

      const policy = await get('/pt-br/privacidade')
      if (policy.status === 200) {
        const text = mainText(policy.body)
        for (const word of ['cookies', 'Google', 'terceiros', 'LGPD', 'Google Fonts', 'Google Analytics'])
          if (!text.includes(word)) errors.push(`política não menciona "${word}"`)
        for (const href of [
          'https://policies.google.com/technologies/partner-sites',
          'https://adssettings.google.com',
          'https://www.aboutads.info',
        ])
          if (!policy.body.includes(`href="${href}`)) errors.push(`política sem link para ${href}`)
        if (!policy.body.includes('contato@nerdifica.com')) errors.push('política sem e-mail de contato')
      }
      const terms = await get('/pt-br/termos')
      if (terms.status === 200 && !/teste/i.test(mainText(terms.body)))
        errors.push('termos não mencionam uso do gerador para testes')
      if (errors.length) fail(errors.join(' | '))
    },
  },
  {
    id: 'F0.12',
    name: 'GA4 + Consent Mode v2: desligado sem NUXT_PUBLIC_GA_ID; com ID, consent default (EEE/UK/CH) antes do config',
    async run(ctx) {
      const errors = []
      const pages = ['/pt-br', ...ctx.urls]
      if (!EXPECTED_GA_ID) {
        for (const url of pages) {
          const body = await html(url)
          if (/googletagmanager\.com|gtag\(|gtag\/js|google-analytics\.com|dataLayer/i.test(body))
            errors.push(`${url} referencia Google Analytics/gtag sem ID configurado`)
        }
        if (errors.length) fail(list(errors))
        return
      }
      const eea = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH']
      for (const url of pages) {
        const body = await html(url)
        const loader = body.indexOf(`googletagmanager.com/gtag/js?id=${EXPECTED_GA_ID}`)
        const defaults = [...body.matchAll(/gtag\('consent','default',(\{[^}]*\})\)/g)].map((m) => ({
          index: m.index,
          value: (() => {
            try {
              return JSON.parse(m[1])
            } catch {
              return null
            }
          })(),
        }))
        const cfg = body.indexOf(`'config','${EXPECTED_GA_ID}'`)
        const keys = ['ad_storage', 'ad_user_data', 'ad_personalization', 'analytics_storage']
        if (loader < 0) errors.push(`${url}: loader gtag.js ausente`)
        else if (defaults.length !== 2 || cfg < 0 || defaults.some((d) => !d.value))
          errors.push(`${url}: esperava 2 consent default (com region e resto do mundo) e config; achei ${defaults.length} default(s)`)
        else {
          const [withRegion, rest] = defaults
          if (!Array.isArray(withRegion.value.region)) errors.push(`${url}: 1º consent default deveria ter region`)
          else if (rest.value.region) errors.push(`${url}: 2º consent default (resto do mundo) não deve ter region`)
          else if (!(withRegion.index < rest.index && rest.index < cfg && cfg < loader))
            errors.push(`${url}: ordem esperada: default com region, default resto do mundo, config, loader gtag.js`)
          const codes = Array.isArray(withRegion.value.region) ? withRegion.value.region : []
          const miss = eea.filter((c) => !codes.includes(c))
          if (miss.length) errors.push(`${url}: region sem ${miss.join(',')}`)
          for (const k of keys) {
            if (withRegion.value[k] !== 'denied') errors.push(`${url}: ${k} com region deveria ser denied`)
            if (rest.value[k] !== EXPECTED_GA_REST)
              errors.push(`${url}: ${k} no resto do mundo deveria ser ${EXPECTED_GA_REST}`)
          }
          if (withRegion.value.wait_for_update !== 500 || rest.value.wait_for_update !== 500)
            errors.push(`${url}: wait_for_update deveria ser 500`)
          if (!/ads_data_redaction['"]?\s*,\s*true/.test(body)) errors.push(`${url}: ads_data_redaction ausente`)
          if (!/send_page_view['"]?\s*:\s*false/.test(body)) errors.push(`${url}: send_page_view deveria ser false (page_view manual por rota)`)
        }
        if (errors.length > 4) break
      }
      if (errors.length) fail(list(errors))
    },
  },
  {
    id: 'ADS-ORDER',
    name: 'Com ID do AdSense: adsbygoogle.js no HTML; com GA também, o consent default vem antes dele',
    async run(ctx) {
      if (!EXPECTED_ADS_ID) {
        const bad = []
        for (const url of ['/pt-br', ...ctx.urls])
          if (/adsbygoogle\.js/.test(await html(url))) bad.push(url)
        if (bad.length) fail(`adsbygoogle.js sem ID configurado em: ${list(bad)}`)
        return
      }
      const errors = []
      for (const url of ['/pt-br', ...ctx.urls]) {
        const body = await html(url)
        const ads = body.indexOf('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js')
        if (ads < 0) errors.push(`${url}: adsbygoogle.js ausente`)
        else if (!body.includes(`client=${EXPECTED_ADS_ID}`)) errors.push(`${url}: client= diferente do ID configurado`)
        else if (EXPECTED_GA_ID) {
          const def = body.indexOf("'consent','default'")
          if (def < 0) errors.push(`${url}: consent default ausente`)
          else if (def > ads) errors.push(`${url}: adsbygoogle.js aparece antes do consent default`)
        }
        if (errors.length > 4) break
      }
      if (errors.length) fail(list(errors))
    },
  },
  {
    id: 'PLACEHOLDERS',
    name: 'Nenhum marcador de rascunho ([SEU NOME], [SUA BIO], [CIDADE/UF], [DATA DE VIGÊNCIA], [PRAZO DE RETENÇÃO...]) no HTML',
    // Gate for "ready to merge". The markdown renderer swallows the brackets, so the HTML shows
    // the bare words; match with or without brackets. Warning only with --allow-placeholders.
    warnOnly: () => ALLOW_PLACEHOLDERS,
    async run(ctx) {
      const markers = /SEU NOME|SUA BIO|CIDADE\/UF|DATA DE VIG[ÊE]NCIA|PRAZO DE RETEN[ÇC][ÃA]O/g
      const found = []
      for (const url of ['/pt-br', ...ctx.urls]) {
        const hits = new Set((await html(url)).match(markers) || [])
        if (hits.size) found.push(`${url}: ${[...hits].join(', ')}`)
      }
      if (found.length)
        fail(
          `${found.length} página(s) com marcador de rascunho (o dono precisa preencher):\n         ` +
            [...new Set(found)].join('\n         ')
        )
    },
  },
]

async function main() {
  const only = POSITIONAL.slice(1)
  console.log(`Base: ${BASE}`)
  let sitemap
  try {
    sitemap = await readSitemap()
  } catch (err) {
    console.error(`Erro ao ler o sitemap: ${err.message}`)
    process.exit(2)
  }
  console.log(`Sitemap: ${sitemap.children.length} arquivo(s), ${sitemap.urls.length} URL(s)\n`)
  const ctx = { base: BASE, urls: sitemap.urls, get, html }

  let failed = 0
  for (const check of CHECKS) {
    if (only.length && !only.includes(check.id)) continue
    try {
      const result = await check.run(ctx)
      const warnings = result?.warnings || []
      if (warnings.length)
        console.log(`WARN ${check.id}  ${check.name}\n       -> ${warnings.join('\n       -> ')}`)
      else console.log(`PASS ${check.id}  ${check.name}`)
    } catch (err) {
      if (check.warnOnly?.() === true) {
        console.log(`WARN ${check.id}  ${check.name}\n       -> ${err.message}`)
        continue
      }
      failed++
      console.log(`FAIL ${check.id}  ${check.name}\n       -> ${err.message}`)
    }
  }
  console.log(failed ? `\n${failed} check(s) falharam.` : '\nTodos os checks passaram (avisos não contam).')
  process.exit(failed ? 1 : 0)
}

main().catch((err) => {
  console.error('Erro inesperado:', err)
  process.exit(2)
})
