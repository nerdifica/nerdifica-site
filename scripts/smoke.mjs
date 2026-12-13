#!/usr/bin/env node
// Smoke test: every URL in the sitemap renders a sane page.
// Usage: node scripts/smoke.mjs [baseUrl]   (or SMOKE_BASE_URL; default http://localhost:3000)
//
// Reads /sitemap_index.xml -> each page sitemap -> every <loc>. The sitemap always lists
// absolute https://nerdifica.com URLs, so each URL's origin is rewritten to the base URL (this
// is a no-op when testing production itself). Checks per page:
//   HTTP 200, non-empty <title>, exactly one <h1>, <link rel="canonical">, a <main>, and no Nuxt
//   error page (error in the payload, __NUXT_ERROR__, "<status> - " error title).
// When the response carries a CSP (or CSP-Report-Only) with a nonce, every <script> must carry
// that nonce (see scripts/csp-html.mjs). Also: /robots.txt answers 200 and the sitemap lists at least one URL.
// SEO rules: sitemap pages are never noindex; a few permanent redirects (REDIRECT_CASES) answer
// 301 to the right place; missing URLs (ERROR_CASES) answer 404 with X-Robots-Tag noindex and no
// canonical/alternate pointing at them.
//
// Env: SMOKE_CONCURRENCY (default 4), SMOKE_RETRIES (default 3, network errors / 5xx only),
// SMOKE_TIMEOUT_MS (default 20000).
// Exit code 0 = all good, 1 = at least one failure (table printed), 2 = could not run.

import { checkCspHtml, extractHeaderNonce } from './csp-html.mjs'

const ARGS = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const BASE = (ARGS[0] || process.env.SMOKE_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '')
const CONCURRENCY = Number(process.env.SMOKE_CONCURRENCY) || 4
const RETRIES = Number(process.env.SMOKE_RETRIES ?? 3)
const TIMEOUT_MS = Number(process.env.SMOKE_TIMEOUT_MS) || 20000

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Maps an absolute sitemap URL onto BASE (keeps path + query). */
function toBase(url) {
  const u = new URL(url, BASE)
  return `${BASE}${u.pathname}${u.search}`
}

/** GET with timeout; retries network errors and 5xx (transient on a live server). */
async function get(url, accept = 'text/html') {
  let lastError
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    if (attempt > 0) await sleep(1000 * 2 ** (attempt - 1))
    try {
      const res = await fetch(url, {
        headers: { accept, 'user-agent': 'nerdifica-smoke/1.0' },
        redirect: 'manual',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      const body = await res.text()
      if (res.status >= 500 && attempt < RETRIES) {
        lastError = new Error(`HTTP ${res.status}`)
        continue
      }
      return { status: res.status, body, headers: res.headers }
    } catch (err) {
      lastError = err
    }
  }
  throw new Error(`${lastError?.cause?.code || lastError?.name || 'error'}: ${lastError?.message}`)
}

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'))

/** Returns a list of problems with the page (empty = OK). */
function checkPage(status, html, headers) {
  const problems = []
  if (status !== 200) problems.push(`HTTP ${status}`)

  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  if (!title || !title[1].trim()) problems.push('empty/missing <title>')
  else if (/^\s*\d{3}\s+-\s/.test(title[1])) problems.push(`error title "${title[1].trim()}"`)

  const h1Count = (html.match(/<h1[\s>]/gi) || []).length
  if (h1Count !== 1) problems.push(`${h1Count} <h1> (expected 1)`)

  if (!/<link[^>]+rel="canonical"[^>]*>/i.test(html)) problems.push('no canonical')
  if (!/<main[\s>]/i.test(html)) problems.push('no <main>')

  if (html.includes('__NUXT_ERROR__')) problems.push('__NUXT_ERROR__ marker')
  const payload = html.match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)
  if (payload) {
    try {
      const data = JSON.parse(payload[1])
      const root = data[1]
      if (root && typeof root === 'object' && 'error' in root && data[root.error] !== null) {
        problems.push('Nuxt payload carries an error (error page rendered)')
      }
    } catch {
      problems.push('unparseable __NUXT_DATA__ payload')
    }
  }

  if (/noindex/i.test(headers?.get('x-robots-tag') ?? '')) problems.push('X-Robots-Tag noindex')
  if (/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html)) problems.push('meta noindex')

  const csp =
    headers?.get('content-security-policy') || headers?.get('content-security-policy-report-only')
  const nonce = extractHeaderNonce(csp)
  if (nonce) problems.push(...checkCspHtml(html, nonce).map((p) => `CSP: ${p}`))
  return problems
}

// Redirects that must stay permanent (see nuxt.config.ts routeRules and
// server/lib/locale-redirect.ts). [path, expected status, expected Location path or null].
const REDIRECT_CASES = [
  ['/', 301, '/pt-br'],
  ['/pt-br/jogos/tool/gerador-de-dados', 301, '/pt-br/tech/tool/gerador-de-dados'],
  ['/pt-br/gerador-de-dados', 301, '/pt-br/tech'],
  ['/pt-br/gerador-de-dados/blog', 301, '/pt-br/tech/blog'],
  ['/pt-br/gerador-de-dados/tool/gerador-de-dados', 301, '/pt-br/tech/tool/gerador-de-dados'],
  [
    '/pt-br/gerador-de-dados/blog/como-gerar-dados-ficticios-para-testes',
    301,
    '/pt-br/tech/blog/como-gerar-dados-ficticios-para-testes',
  ],
  ['/pt-br/gerador-de-dados/blog/smoke-nao-existe', 404, null],
  ['/es', 301, '/pt-br'],
  ['/en/finance/tool/interest-calculator', 301, '/pt-br/financas/tool/calculadora-juros'],
  ['/es/sobre', 301, '/pt-br/sobre'],
  ['/es/smoke-nao-existe', 404, null],
]

// Missing URLs: 404, never indexable, no canonical/hreflang/alternate pointing at them.
// [path, Accept header].
const ERROR_CASES = [
  ['/pt-br/smoke-nao-existe', 'text/html'],
  ['/pt-br/financas/tool/smoke-nao-existe', 'text/html'],
  ['/pt-br/financas/blog/smoke-nao-existe', 'text/html'],
  ['/pt-br/smoke-nao-existe', 'application/json'],
  ['/pt-br/smoke-nao-existe.md', 'text/markdown'],
]

/** Returns a list of problems with an error response (empty = OK). */
function checkErrorResponse(status, body, headers) {
  const problems = []
  if (status !== 404) problems.push(`HTTP ${status} (expected 404)`)
  if (!/noindex/i.test(headers.get('x-robots-tag') ?? '')) {
    problems.push(`X-Robots-Tag "${headers.get('x-robots-tag') ?? ''}" (expected noindex)`)
  }
  const link = headers.get('link')
  if (link !== null && !link.trim()) problems.push('empty Link header')
  if (/rel="?(?:alternate|canonical)/i.test(link ?? '')) problems.push(`Link header: ${link}`)
  if (/<link[^>]+rel="(?:canonical|alternate)"/i.test(body)) problems.push('canonical/alternate <link>')
  return problems
}

async function checkSeoRules(failures) {
  for (const [path, status, location] of REDIRECT_CASES) {
    try {
      const res = await get(`${BASE}${path}`)
      const got = res.headers.get('location')
      const gotPath = got === null ? null : new URL(got, BASE).pathname
      const ok = res.status === status && (location === null || gotPath === location)
      if (!ok) failures.push([path, `HTTP ${res.status} -> ${got} (expected ${status} -> ${location})`])
      console.log(`${ok ? ' ok ' : 'FAIL'} ${path} (redirect)`)
    } catch (err) {
      failures.push([path, err.message])
    }
  }
  for (const [path, accept] of ERROR_CASES) {
    try {
      const { status, body, headers } = await get(`${BASE}${path}`, accept)
      const problems = checkErrorResponse(status, body, headers)
      for (const p of problems) failures.push([`${path} (${accept})`, p])
      console.log(`${problems.length ? 'FAIL' : ' ok '} ${path} (404, ${accept})`)
    } catch (err) {
      failures.push([path, err.message])
    }
  }
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length)
  let next = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++
      results[i] = await fn(items[i], i)
    }
  })
  await Promise.all(workers)
  return results
}

function printTable(rows) {
  const headers = ['URL', 'Problem']
  const widths = headers.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)))
  const line = (cells) => `| ${cells.map((c, i) => c.padEnd(widths[i])).join(' | ')} |`
  console.log(line(headers))
  console.log(`|${widths.map((w) => '-'.repeat(w + 2)).join('|')}|`)
  for (const row of rows) console.log(line(row))
}

async function main() {
  console.log(`Smoke test against ${BASE} (concurrency ${CONCURRENCY}, retries ${RETRIES})`)
  const failures = []

  const robots = await get(`${BASE}/robots.txt`, 'text/plain').catch((e) => ({ status: e.message, body: '' }))
  if (robots.status !== 200) failures.push(['/robots.txt', `HTTP ${robots.status}`])

  const index = await get(`${BASE}/sitemap_index.xml`, 'application/xml')
  if (index.status !== 200) throw new Error(`/sitemap_index.xml answered HTTP ${index.status}`)
  const sitemaps = locs(index.body)
  if (sitemaps.length === 0) throw new Error('/sitemap_index.xml lists no sitemaps')

  const pageUrls = []
  for (const sitemap of sitemaps) {
    const res = await get(toBase(sitemap), 'application/xml')
    if (res.status !== 200) {
      failures.push([new URL(sitemap).pathname, `sitemap HTTP ${res.status}`])
      continue
    }
    pageUrls.push(...locs(res.body))
  }
  const urls = [...new Set(pageUrls.map(toBase))]
  if (urls.length === 0) failures.push(['(sitemap)', 'sitemap lists 0 URLs (expected >= 1)'])

  await mapLimit(urls, CONCURRENCY, async (url) => {
    const path = url.slice(BASE.length) || '/'
    try {
      const { status, body, headers } = await get(url)
      const problems = checkPage(status, body, headers)
      for (const p of problems) failures.push([path, p])
      console.log(`${problems.length ? 'FAIL' : ' ok '} ${path}`)
    } catch (err) {
      failures.push([path, err.message])
      console.log(`FAIL ${path}`)
    }
  })

  await checkSeoRules(failures)

  console.log(`\n${urls.length} URL(s) from ${sitemaps.length} sitemap(s) checked.`)
  if (failures.length) {
    console.log(`\n${failures.length} failure(s):\n`)
    printTable(failures.sort((a, b) => a[0].localeCompare(b[0])))
    process.exit(1)
  }
  console.log('All smoke checks passed.')
}

main().catch((err) => {
  console.error(`Smoke test could not run: ${err.message}`)
  process.exit(2)
})
