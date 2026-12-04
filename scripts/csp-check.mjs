#!/usr/bin/env node
// Acceptance check for the script CSP (nonce + 'strict-dynamic', server/plugins/csp.ts).
// Usage: node scripts/csp-check.mjs [baseUrl] [--spawn-enforce] [CHECK_ID ...]
//   (baseUrl default http://localhost:3000)
//
// Env: NUXT_CSP_MODE   the mode the server under test runs with (off | report-only | enforce;
//                      default report-only). Give the script the SAME value as the server.
//
// --spawn-enforce also starts a second server (`node .output/server/index.mjs`, PORT 3101,
// NUXT_CSP_MODE=enforce, fake GA/AdSense IDs), checks it and stops it. Needs a prior `npm run build`.
//
// To add a check: push an entry to CHECKS. `run(ctx)` returns nothing on success and throws an
// Error (message = what is wrong) on failure.
// Exit code 0 = all good, 1 = at least one check failed, 2 = could not run.

import { spawn } from 'node:child_process'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkCspHtml, extractHeaderNonce } from './csp-html.mjs'

const ARGS = process.argv.slice(2)
const SPAWN_ENFORCE = ARGS.includes('--spawn-enforce')
const POSITIONAL = ARGS.filter((a) => !a.startsWith('--'))
const BASE = (POSITIONAL[0] || 'http://localhost:3000').replace(/\/+$/, '')
const ONLY = POSITIONAL.slice(1)
const MODE = ['off', 'enforce'].includes((process.env.NUXT_CSP_MODE || '').trim().toLowerCase())
  ? process.env.NUXT_CSP_MODE.trim().toLowerCase()
  : 'report-only'
const ENFORCE_PORT = 3101
const ROOT = fileURLToPath(new URL('..', import.meta.url))

const HEADER_ENFORCE = 'content-security-policy'
const HEADER_REPORT_ONLY = 'content-security-policy-report-only'
const headerFor = (mode) => (mode === 'enforce' ? HEADER_ENFORCE : HEADER_REPORT_ONLY)

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const fail = (msg) => {
  throw new Error(msg)
}

async function request(base, path, { method = 'GET', headers = {}, body, accept = 'text/html' } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    redirect: 'manual',
    headers: { accept, ...headers },
    body,
    signal: AbortSignal.timeout(20000),
  })
  return {
    status: res.status,
    headers: res.headers,
    location: res.headers.get('location'),
    body: await res.text(),
  }
}

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'))
const pathOf = (u) => {
  const url = new URL(u, BASE)
  return url.pathname + url.search
}

async function readSitemap(base) {
  const index = await request(base, '/sitemap_index.xml', { accept: 'application/xml' })
  if (index.status !== 200) fail(`/sitemap_index.xml respondeu ${index.status}`)
  const urls = []
  for (const child of locs(index.body).map(pathOf)) {
    const res = await request(base, child, { accept: 'application/xml' })
    if (res.status !== 200) fail(`${child} respondeu ${res.status}`)
    urls.push(...locs(res.body).map(pathOf))
  }
  return [...new Set(urls)]
}

/** Problems with the CSP headers of an HTML response, or the nonce when it is fine. */
function appHeaderNonce(res, mode, label) {
  const wanted = headerFor(mode)
  const other = wanted === HEADER_ENFORCE ? HEADER_REPORT_ONLY : HEADER_ENFORCE
  const value = res.headers.get(wanted)
  if (!value) fail(`${label}: sem header ${wanted}`)
  if (res.headers.get(other)) fail(`${label}: header ${other} não esperado no modo ${mode}`)
  if (/,/.test(value)) fail(`${label}: ${wanted} duplicado ou com vírgula: ${value}`)
  const nonce = extractHeaderNonce(value)
  if (!nonce) fail(`${label}: ${wanted} sem nonce: ${value}`)
  for (const needle of ["'strict-dynamic'", 'report-uri /_csp-report', 'report-to csp']) {
    if (!value.includes(needle)) fail(`${label}: política sem ${needle}: ${value}`)
  }
  if (value.includes('style-src')) fail(`${label}: política não deveria ter style-src`)
  const endpoints = res.headers.get('reporting-endpoints') || ''
  if (!/^csp="https?:\/\/[^"]+\/_csp-report"$/.test(endpoints)) fail(`${label}: Reporting-Endpoints inválido: "${endpoints}"`)
  return nonce
}

function assertPage(res, mode, label) {
  if (res.status !== 200) fail(`${label} respondeu ${res.status}, esperado 200`)
  if (mode === 'off') {
    if (res.headers.get(HEADER_ENFORCE) || res.headers.get(HEADER_REPORT_ONLY)) fail(`${label}: header CSP presente com o modo off`)
    return
  }
  const nonce = appHeaderNonce(res, mode, label)
  const problems = checkCspHtml(res.body, nonce)
  if (problems.length) fail(`${label}: ${problems.length} problema(s)\n         ${problems.slice(0, 5).join('\n         ')}`)
}

// The app's policy only (Nitro's own JSON error responses carry "script-src 'none'", which is fine).
const hasAppCsp = (res) =>
  Boolean(res.headers.get('reporting-endpoints')) ||
  [HEADER_ENFORCE, HEADER_REPORT_ONLY].some((h) => (res.headers.get(h) || '').includes('nonce-'))

async function pickPages(ctx) {
  const urls = ctx.urls
  const hub = urls.find((u) => /^\/pt-br\/(?!autor$|sobre$|contato$|privacidade$|termos$)[^/]+$/.test(u))
  const tools = urls.filter((u) => /^\/pt-br\/[^/]+\/tool\/[^/]+$/.test(u))
  const blog = urls.find((u) => /^\/pt-br\/[^/]+\/blog\/.+/.test(u))
  let tool = tools[0]
  for (const t of tools) {
    if ((await ctx.get(t)).body.includes('FAQPage')) {
      tool = t
      break
    }
  }
  if (!hub || !tool || !blog) fail(`sitemap sem página de nicho/ferramenta/blog (hub=${hub}, tool=${tool}, blog=${blog})`)
  return { hub, tool, blog }
}

const reportBody = (over = {}) =>
  JSON.stringify({
    'csp-report': {
      'document-uri': 'https://nerdifica.com/pt-br',
      'blocked-uri': 'https://csp-check.example/x.js',
      'effective-directive': 'script-src-elem',
      disposition: 'report',
      ...over,
    },
  })
const post = (base, body, type) =>
  request(base, '/_csp-report', { method: 'POST', headers: { 'content-type': type }, body, accept: '*/*' })

const CHECKS = [
  {
    id: 'PAGES',
    name: 'Home, nicho, ferramenta (FAQ) e blog: um header CSP do modo esperado, Reporting-Endpoints e todos os scripts com o nonce',
    async run(ctx) {
      const { hub, tool, blog } = await pickPages(ctx)
      for (const path of ['/pt-br', hub, tool, blog]) assertPage(await ctx.fetch(path), MODE, path)
    },
  },
  {
    id: 'NONCE-UNIQUE',
    name: 'Duas requisições seguidas à mesma URL recebem nonces diferentes',
    async run(ctx) {
      if (MODE === 'off') return
      const a = extractHeaderNonce((await ctx.fetch('/pt-br')).headers.get(headerFor(MODE)))
      const b = extractHeaderNonce((await ctx.fetch('/pt-br')).headers.get(headerFor(MODE)))
      if (!a || !b) fail('sem nonce no header')
      if (a === b) fail(`mesmo nonce em requisições diferentes: ${a}`)
    },
  },
  {
    id: '404',
    name: 'Página 404 (HTML): nonce do header igual ao dos scripts, ou sem header',
    async run(ctx) {
      const res = await ctx.fetch('/pt-br/nao-existe-xyz')
      if (res.status !== 404) fail(`respondeu ${res.status}, esperado 404`)
      const value = res.headers.get(headerFor(MODE))
      if (!value) {
        if (MODE !== 'off' && /<script/i.test(res.body) && /nonce="/.test(res.body)) fail('scripts com nonce mas sem header CSP')
        return
      }
      const nonce = extractHeaderNonce(value)
      const problems = checkCspHtml(res.body, nonce)
      if (problems.length) fail(`${problems.length} problema(s)\n         ${problems.slice(0, 5).join('\n         ')}`)
    },
  },
  {
    id: 'NON-HTML',
    name: 'Rotas fora do renderer (robots, sitemap, llms.txt, ads.txt, /_nuxt/*) ficam sem header CSP do app e mantêm cache-control',
    async run(ctx) {
      const home = await ctx.fetch('/pt-br')
      const entry = /<script[^>]+src="(\/_nuxt\/[^"]+\.js)"/.exec(home.body)?.[1]
      if (!entry) fail('nenhum /_nuxt/*.js encontrado na home')
      const targets = [
        ['/robots.txt', [200]],
        ['/sitemap_index.xml', [200]],
        ['/llms.txt', [200, 404]],
        ['/ads.txt', [200, 404]],
        ['/_nuxt/builds/latest.json', [200]],
        [entry, [200]],
      ]
      for (const [path, statuses] of targets) {
        const res = await ctx.fetch(path, { accept: '*/*' })
        if (!statuses.includes(res.status)) fail(`${path} respondeu ${res.status}, esperado ${statuses.join('/')}`)
        if (hasAppCsp(res)) fail(`${path} tem header CSP/Reporting-Endpoints do app`)
      }
      const asset = await ctx.fetch(entry, { accept: '*/*' })
      if (!asset.headers.get('cache-control')) fail(`${entry} sem cache-control`)
    },
  },
  {
    id: 'REDIRECTS',
    name: '/ mantém o redirect i18n e /es mantém 301 (sem header CSP)',
    async run(ctx) {
      const root = await ctx.fetch('/')
      if (root.status < 300 || root.status >= 400 || !root.location) fail(`/ respondeu ${root.status} sem Location`)
      if (!root.location.includes('/pt-br')) fail(`/ redireciona para ${root.location}`)
      if (hasAppCsp(root)) fail('/ (redirect) com header CSP')
      if (!/(^|,)\s*es\s*(,|$)/.test(process.env.NUXT_ENABLED_LOCALES || '')) {
        const es = await ctx.fetch('/es')
        if (es.status !== 301) fail(`/es respondeu ${es.status}, esperado 301`)
      }
    },
  },
  {
    id: 'REPORT-ENDPOINT',
    name: '/_csp-report: 204 válido (legado e reports+json), 415, 413, 400, GET 405 com Allow: POST, 30 POSTs iguais',
    async run(ctx) {
      const b = ctx.base
      const legacy = await post(b, reportBody(), 'application/csp-report')
      if (legacy.status !== 204) fail(`relatório legado: ${legacy.status}, esperado 204`)
      if (legacy.body) fail('204 com corpo')
      const modern = await post(
        b,
        JSON.stringify([{ type: 'csp-violation', body: { blockedURL: 'https://csp-check.example/y.js', documentURL: 'https://nerdifica.com/pt-br', effectiveDirective: 'script-src-elem', disposition: 'report' } }]),
        'application/reports+json'
      )
      if (modern.status !== 204) fail(`reports+json: ${modern.status}, esperado 204`)
      const text = await post(b, reportBody(), 'text/plain')
      if (text.status !== 415) fail(`text/plain: ${text.status}, esperado 415`)
      const big = await post(b, reportBody({ 'script-sample': 'x'.repeat(9 * 1024) }), 'application/csp-report')
      if (big.status !== 413) fail(`9 KiB: ${big.status}, esperado 413`)
      const bad = await post(b, '{not json', 'application/csp-report')
      if (bad.status !== 400) fail(`JSON inválido: ${bad.status}, esperado 400`)
      const get = await request(b, '/_csp-report', { accept: '*/*' })
      if (get.status !== 405) fail(`GET respondeu ${get.status}, esperado 405`)
      if (get.headers.get('allow') !== 'POST') fail(`GET sem Allow: POST (Allow="${get.headers.get('allow')}")`)
      const burst = await Promise.all(Array.from({ length: 30 }, () => post(b, reportBody(), 'application/csp-report')))
      const odd = burst.filter((r) => r.status !== 204)
      if (odd.length) fail(`${odd.length}/30 POSTs iguais sem 204 (${odd[0].status})`)
    },
  },
  {
    id: 'NO-STATIC-HTML',
    name: 'Nenhum *.html pré-renderizado em .output/public (o nonce exige HTML por requisição)',
    async run() {
      const dir = join(ROOT, '.output', 'public')
      if (!existsSync(dir)) return
      const found = []
      const walk = (d) => {
        for (const name of readdirSync(d)) {
          const p = join(d, name)
          if (statSync(p).isDirectory()) walk(p)
          else if (name.endsWith('.html')) found.push(p)
        }
      }
      walk(dir)
      if (found.length) fail(`HTML estático encontrado: ${found.slice(0, 5).join(', ')}`)
    },
  },
]

function makeCtx(base, urls) {
  return { base, urls, fetch: (path, opts) => request(base, path, opts), get: (path) => request(base, path) }
}

async function runChecks(checks, ctx, label = '') {
  let failed = 0
  for (const check of checks) {
    if (ONLY.length && !ONLY.includes(check.id)) continue
    try {
      await check.run(ctx)
      console.log(`PASS ${label}${check.id}  ${check.name}`)
    } catch (err) {
      failed++
      console.log(`FAIL ${label}${check.id}  ${check.name}\n       -> ${err.message}`)
    }
  }
  return failed
}

// --- --spawn-enforce ---------------------------------------------------------------------------
const ENFORCE_CHECKS = [
  {
    id: 'ENFORCE-HEADER',
    name: 'Modo enforce: header Content-Security-Policy (sem Report-Only)',
    async run(ctx) {
      assertPage(await ctx.fetch('/pt-br'), 'enforce', '/pt-br')
    },
  },
  {
    id: 'ENFORCE-GOOGLE-SCRIPTS',
    name: 'Consent inline e adsbygoogle.js com nonce; consent antes do adsbygoogle',
    async run(ctx) {
      const res = await ctx.fetch('/pt-br')
      const nonce = extractHeaderNonce(res.headers.get(HEADER_ENFORCE))
      if (!nonce) fail('sem nonce no header')
      const scripts = [...res.body.matchAll(/<script(?=[\s>])[^>]*>([\s\S]*?)<\/script>/gi)]
      const consent = scripts.find((m) => !/\ssrc=/.test(m[0]) && /consent/.test(m[1]))
      const ads = scripts.find((m) => /adsbygoogle\.js/.test(m[0]))
      if (!consent) fail('script inline de consent não encontrado (NUXT_PUBLIC_GA_ID não chegou ao servidor?)')
      if (!ads) fail('adsbygoogle.js não encontrado (NUXT_PUBLIC_ADSENSE_ID não chegou ao servidor?)')
      const slp = scripts.find((m) => /data-nuxt-i18n-slp/.test(m[0]))
      if (slp && !slp[0].includes(`nonce="${nonce}"`)) fail('script data-nuxt-i18n-slp sem o nonce do header')
      for (const [name, m] of [['consent', consent], ['adsbygoogle.js', ads]]) {
        if (!m[0].includes(`nonce="${nonce}"`)) fail(`${name} sem o nonce do header`)
      }
      if (consent.index > ads.index) fail('consent depois do adsbygoogle.js')
    },
  },
]

async function spawnEnforce() {
  const child = spawn(process.execPath, ['.output/server/index.mjs'], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(ENFORCE_PORT),
      NUXT_CSP_MODE: 'enforce',
      NUXT_PUBLIC_GA_ID: 'G-TEST12345',
      NUXT_PUBLIC_ADSENSE_ID: 'ca-pub-0000000000000000',
    },
    stdio: 'ignore',
  })
  let exited = false
  child.on('exit', () => (exited = true))
  const base = `http://localhost:${ENFORCE_PORT}`
  try {
    for (let i = 0; i < 40; i++) {
      if (exited) throw new Error('servidor enforce terminou antes de subir (porta 3101 ocupada? falta npm run build?)')
      try {
        if ((await request(base, '/pt-br')).status === 200) break
      } catch {
        /* not up yet */
      }
      await sleep(500)
      if (i === 39) throw new Error('servidor enforce não respondeu em 20s')
    }
    return await runChecks(ENFORCE_CHECKS, makeCtx(base, []), '[enforce] ')
  } finally {
    child.kill()
  }
}

async function main() {
  console.log(`Base: ${BASE}  (modo esperado: ${MODE})`)
  let urls
  try {
    urls = await readSitemap(BASE)
  } catch (err) {
    console.error(`Erro ao ler o sitemap: ${err.message}`)
    process.exit(2)
  }
  let failed = await runChecks(CHECKS, makeCtx(BASE, urls))
  if (SPAWN_ENFORCE) {
    try {
      failed += await spawnEnforce()
    } catch (err) {
      console.log(`FAIL [enforce] spawn\n       -> ${err.message}`)
      failed++
    }
  }
  console.log(failed ? `\n${failed} check(s) falharam.` : '\nTodos os checks passaram.')
  process.exit(failed ? 1 : 0)
}

main().catch((err) => {
  console.error('Erro inesperado:', err)
  process.exit(2)
})
