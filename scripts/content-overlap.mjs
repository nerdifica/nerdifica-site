// Pure helpers for the repeated-content gate (A01): text shared between two pages of the site.
// Used by scripts/adsense-phase0-check.mjs and its tests. No network, no Nuxt.
//
// For every pair of sitemap pages it looks for:
//   - containment: share of a page's 8-word shingles (normalized <main> text without component
//     text, see ownMain; boilerplate shingles removed) found in the other page, above
//     OVERLAP.maxContainment;
//   - identical blocks: a paragraph, list item, table cell or FAQ answer with >= 25 words
//     that appears, normalized, in both pages;
//   - repeated FAQ: the same question (HTML <details><summary> or JSON-LD FAQPage);
//   - the same <title>, <h1> or meta description.
// Pairs listed in OVERLAP_EXCEPTIONS (scripts/content-minimums.mjs) only warn while they still
// repeat; once they no longer repeat they fail until removed, so the list only shrinks.

import { OVERLAP_EXCEPTIONS, mainHtml, mainText } from './content-minimums.mjs'

export const OVERLAP = Object.freeze({
  /** words per shingle */
  shingle: 8,
  /**
   * max share of a page's shingles found in another page (0..1). Calibrated on the live site
   * (2026-12-08): the highest pair was 1.6%, so 10% leaves room for common phrases while 20%
   * would let ~180 copied words of a 900-word article through.
   */
  maxContainment: 0.1,
  /** containment is not judged for a page with fewer own shingles (hubs, listings: cards only) */
  minShingles: 20,
  /** a shingle in at least this share of the pages is boilerplate (notices, components) */
  boilerplateShare: 0.5,
  /** identical blocks with at least this many words fail */
  minBlockWords: 25,
})

/** Lowercase, letters and digits only, single spaces. */
export function normalize(text) {
  return String(text || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

const words = (text) => {
  const n = normalize(text)
  return n ? n.split(' ') : []
}

const decode = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')

const stripTags = (html) =>
  decode(
    html
      .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' ')
  )

/** Normalized text blocks of <main>: paragraphs, list items, cells, quotes, FAQ answers. */
export function textBlocks(body, minWords = OVERLAP.minBlockWords) {
  const html = mainHtml(body)
  const out = new Set()
  const add = (fragment) => {
    const n = normalize(stripTags(fragment))
    if (n && n.split(' ').length >= minWords) out.add(n)
  }
  for (const m of html.matchAll(/<(p|li|dd|td|blockquote|figcaption)\b[^>]*>([\s\S]*?)<\/\1>/g)) add(m[2])
  // FAQ answer = <details> without its <summary>
  for (const m of html.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/g))
    add(m[1].replace(/<summary\b[\s\S]*?<\/summary>/, ' '))
  return [...out]
}

/** Normalized FAQ questions: <details><summary> in <main> and JSON-LD FAQPage. */
export function faqQuestions(body) {
  const out = new Set()
  for (const m of mainHtml(body).matchAll(/<details\b[^>]*>\s*<summary\b[^>]*>([\s\S]*?)<\/summary>/g)) {
    const q = normalize(stripTags(m[1]))
    if (q) out.add(q)
  }
  for (const m of body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let data
    try {
      data = JSON.parse(m[1])
    } catch {
      continue
    }
    const nodes = [].concat(data).flatMap((d) => (d && d['@graph'] ? d['@graph'] : [d]))
    for (const node of nodes) {
      if (![].concat(node?.['@type'] || []).includes('FAQPage')) continue
      for (const q of [].concat(node.mainEntity || [])) {
        const n = normalize(q?.name)
        if (n) out.add(n)
      }
    }
  }
  return [...out]
}

/**
 * <main> without component text that repeats across pages by design: links (cards in hubs,
 * listings and the author page, breadcrumbs), <nav>, <aside> (author box) and notices
 * ([data-notice], e.g. the finance disclaimer). What is left is the page's own text.
 */
export function ownMain(body) {
  const html = mainHtml(body)
  return `<main>${html
    .replace(/^<main\b[^>]*>|<\/main>$/g, '')
    .replace(/<(nav|aside)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<([a-z]+)\b[^>]*\sdata-notice\b[^>]*>[\s\S]*?<\/\1>/g, ' ')
    .replace(/<a\b[\s\S]*?<\/a>/g, ' ')}</main>`
}

/** Everything the rule needs from one rendered page. */
export function extractPage(url, body) {
  const pick = (re) => {
    const m = body.match(re)
    return m ? normalize(stripTags(m[1])) : ''
  }
  const own = ownMain(body)
  return {
    url,
    words: words(mainText(own)),
    blocks: textBlocks(own),
    questions: faqQuestions(body),
    title: pick(/<title[^>]*>([\s\S]*?)<\/title>/),
    h1: pick(/<h1\b[^>]*>([\s\S]*?)<\/h1>/),
    description: pick(/<meta[^>]+name="description"[^>]+content="([^"]*)"/),
  }
}

const shingleList = (ws, n) => {
  const out = []
  for (let i = 0; i + n <= ws.length; i++) out.push(ws.slice(i, i + n).join(' '))
  return out
}

const pairKey = (a, b) => (a < b ? `${a} x ${b}` : `${b} x ${a}`)
const short = (s, max = 160) => (s.length > max ? `${s.slice(0, max - 3)}...` : s)
const pct = (x) => `${(x * 100).toFixed(1)}%`

/** First run of shared shingles in page order, as text (example for the error message). */
function sharedRun(list, other) {
  let start = list.findIndex((s) => other.has(s))
  if (start < 0) return ''
  const ws = list[start].split(' ')
  for (let i = start + 1; i < list.length && other.has(list[i]) && ws.length < 30; i++)
    ws.push(list[i].split(' ').at(-1))
  return ws.join(' ')
}

/**
 * Compares every pair of pages.
 * @param {ReturnType<typeof extractPage>[]} pages
 * @param {{ exceptions?: { pair: [string, string], subida: string }[], limits?: Partial<typeof OVERLAP> }} [opts]
 * @returns {{ errors: string[], warnings: string[], pairs: { a: string, b: string, aInB: number, bInA: number, max: number }[] }}
 */
export function checkOverlap(pages, { exceptions = OVERLAP_EXCEPTIONS, limits = {} } = {}) {
  const L = { ...OVERLAP, ...limits }
  const lists = pages.map((p) => shingleList(p.words, L.shingle))
  const sets = lists.map((l) => new Set(l))

  // boilerplate: shingles present in at least boilerplateShare of the pages, and in >= 3 pages
  // (text shared by only two pages is exactly what this rule looks for)
  const df = new Map()
  for (const s of sets) for (const sh of s) df.set(sh, (df.get(sh) || 0) + 1)
  const minDf = Math.max(3, Math.ceil(L.boilerplateShare * pages.length))
  const isBoiler = (sh) => df.get(sh) >= minDf
  const own = lists.map((l) => l.filter((sh) => !isBoiler(sh)))
  const ownSets = own.map((l) => new Set(l))

  const issues = new Map() // pairKey -> string[]
  const note = (a, b, msg) => {
    const k = pairKey(a, b)
    if (!issues.has(k)) issues.set(k, [])
    issues.get(k).push(msg)
  }

  const pairs = []
  for (let i = 0; i < pages.length; i++) {
    for (let j = i + 1; j < pages.length; j++) {
      const [A, B] = [pages[i], pages[j]]
      const inter = [...ownSets[i]].filter((sh) => ownSets[j].has(sh)).length
      const aInB = ownSets[i].size ? inter / ownSets[i].size : 0
      const bInA = ownSets[j].size ? inter / ownSets[j].size : 0
      const max = Math.max(aInB, bInA)
      pairs.push({ a: A.url, b: B.url, aInB, bInA, max })
      const judged = Math.max(
        ownSets[i].size >= L.minShingles ? aInB : 0,
        ownSets[j].size >= L.minShingles ? bInA : 0
      )
      if (judged > L.maxContainment) {
        const sample = aInB >= bInA ? sharedRun(own[i], ownSets[j]) : sharedRun(own[j], ownSets[i])
        note(A.url, B.url, `contenção ${pct(aInB)} / ${pct(bInA)} (> ${pct(L.maxContainment)}), ex.: "${short(sample)}"`)
      }
      const blocksB = new Set(B.blocks)
      for (const block of A.blocks)
        if (blocksB.has(block)) note(A.url, B.url, `bloco igual (${block.split(' ').length} palavras): "${short(block)}"`)
      const qB = new Set(B.questions)
      for (const q of A.questions) if (qB.has(q)) note(A.url, B.url, `pergunta de FAQ repetida: "${q}"`)
      for (const field of ['title', 'h1', 'description'])
        if (A[field] && A[field] === B[field]) note(A.url, B.url, `${field} igual: "${short(A[field])}"`)
    }
  }

  const errors = []
  const warnings = []
  const known = new Map(exceptions.map((e) => [pairKey(...e.pair), e]))
  for (const [k, msgs] of issues) {
    const exception = known.get(k)
    if (exception) warnings.push(`${k}: ${msgs.join('; ')} (exceção temporária até a subida ${exception.subida})`)
    else errors.push(`${k}: ${msgs.join('; ')}`)
  }
  const urls = new Set(pages.map((p) => p.url))
  for (const [k, e] of known) {
    if (!e.pair.every((u) => urls.has(u)))
      errors.push(`${k}: está em OVERLAP_EXCEPTIONS mas uma das páginas não está no sitemap; tire-o da lista`)
    else if (!issues.has(k))
      errors.push(`${k}: não repete mais conteúdo; tire-o de OVERLAP_EXCEPTIONS em scripts/content-minimums.mjs`)
  }
  pairs.sort((x, y) => y.max - x.max)
  return { errors, warnings, pairs }
}
