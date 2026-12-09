import { describe, expect, it } from 'vitest'
import { OVERLAP_EXCEPTIONS } from './content-minimums.mjs'
import { OVERLAP, checkOverlap, extractPage, faqQuestions, normalize, textBlocks } from './content-overlap.mjs'

// n distinct words that only letters make ("xab", "xac", ...), unique per prefix
const letters = (i) => {
  let s = ''
  do {
    s = String.fromCharCode(97 + (i % 26)) + s
    i = Math.floor(i / 26)
  } while (i > 0)
  return s
}
const uniq = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix}${letters(i)}`).join(' ')

const page = (url, main, head = '') =>
  extractPage(url, `<html><head><title>${url}</title>${head}</head><body><main><h1>${url}</h1>${main}</main></body></html>`)

const SHARED_25 = uniq('comum', 30) // a 30-word paragraph
const noExc = { exceptions: [] }

describe('normalize', () => {
  it('lowercases, drops punctuation and collapses spaces', () => {
    expect(normalize('  Quem começa,   tem VANTAGEM? ')).toBe('quem começa tem vantagem')
  })
})

describe('textBlocks / faqQuestions', () => {
  it('reads paragraphs, list items and FAQ answers with 25+ words', () => {
    const body = `<main><p>${uniq('pa', 25)}</p><li>${uniq('li', 24)}</li><details><summary>Pergunta?</summary><p>${uniq('re', 10)}</p> ${uniq('rx', 20)}</details></main>`
    const blocks = textBlocks(body)
    expect(blocks).toContain(normalize(uniq('pa', 25)))
    expect(blocks.some((b) => b.startsWith('pa'))).toBe(true)
    expect(blocks.some((b) => b.startsWith('li'))).toBe(false)
    expect(blocks.some((b) => b.startsWith('re'))).toBe(true) // whole answer: 30 words
  })
  it('reads questions from <details><summary> and from JSON-LD FAQPage', () => {
    const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: 'Só no JSON-LD?' }] }
    const body = `<script type="application/ld+json">${JSON.stringify(ld)}</script><main><details><summary>Quem começa?</summary>x</details></main>`
    expect(faqQuestions(body).sort()).toEqual(['quem começa', 'só no json ld'])
  })
})

describe('checkOverlap', () => {
  it('fails a pair with an identical 25+ word paragraph even below the containment limit', () => {
    const a = page('/a', `<p>${uniq('aa', 400)}</p><p>${SHARED_25}</p>`)
    const b = page('/b', `<p>${uniq('bb', 400)}</p><p>${SHARED_25}</p>`)
    const r = checkOverlap([a, b], noExc)
    expect(r.pairs[0].max).toBeLessThan(OVERLAP.maxContainment)
    expect(r.errors).toHaveLength(1)
    expect(r.errors[0]).toContain('bloco igual (30 palavras)')
  })
  it('does not fail a shared sentence shorter than 25 words below the limit', () => {
    const shared = uniq('frase', 20)
    const a = page('/a', `<p>${uniq('aa', 400)} ${shared}</p>`)
    const b = page('/b', `<p>${uniq('bb', 400)} ${shared}</p>`)
    expect(checkOverlap([a, b], noExc).errors).toEqual([])
  })
  it('fails a pair whose containment is above the limit, with percentage and sample', () => {
    const copied = uniq('copia', 60)
    const a = page('/a', `<p>${uniq('aa', 100)} ${copied.split(' ').slice(0, 20).join(' ')}</p><p>${copied.split(' ').slice(20).join(' ')}</p>`)
    const b = page('/b', `<p>${uniq('bb', 300)}</p><p>${copied.split(' ').slice(0, 20).join(' ')} ${copied.split(' ').slice(20, 40).join(' ')}</p>`)
    const r = checkOverlap([a, b], noExc)
    expect(r.errors).toHaveLength(1)
    expect(r.errors[0]).toMatch(/contenção \d+\.\d% \/ \d+\.\d% \(> 10\.0%\), ex\.: "copiaa copiab/)
  })
  it('ignores boilerplate shingles present in half of the pages or more', () => {
    const boiler = uniq('aviso', 15)
    const pages = ['/a', '/b', '/c', '/d'].map((u, i) => page(u, `<p>${boiler}</p><p>${uniq(`p${letters(i)}`, 30)}</p>`))
    const r = checkOverlap(pages, noExc)
    expect(r.errors).toEqual([])
    expect(r.pairs.every((p) => p.max === 0)).toBe(true)
  })
  it('ignores component text: links/cards, <aside> and [data-notice]', () => {
    const comp = `<p data-notice="niche-notice">${SHARED_25}</p><aside><p>${SHARED_25}</p></aside><a href="/x"><h3>Card</h3><p>${SHARED_25}</p></a>`
    const a = page('/a', `<p>${uniq('aa', 100)}</p>${comp}`)
    const b = page('/b', `<p>${uniq('bb', 100)}</p>${comp}`)
    expect(checkOverlap([a, b], noExc).errors).toEqual([])
  })
  it('fails the same FAQ question in two pages', () => {
    const a = page('/a', `<p>${uniq('aa', 100)}</p><details><summary>Quem começa tem vantagem?</summary>sim</details>`)
    const b = page('/b', `<p>${uniq('bb', 100)}</p><details><summary>Quem começa  tem vantagem</summary>não</details>`)
    const r = checkOverlap([a, b], noExc)
    expect(r.errors).toEqual([expect.stringContaining('pergunta de FAQ repetida: "quem começa tem vantagem"')])
  })
  it('fails the same <title>, <h1> or meta description', () => {
    const desc = '<meta name="description" content="Mesma descrição">'
    const a = extractPage('/a', `<title>T</title>${desc}<main><h1>H</h1><p>${uniq('aa', 50)}</p></main>`)
    const b = extractPage('/b', `<title>T</title>${desc}<main><h1>H</h1><p>${uniq('bb', 50)}</p></main>`)
    const [err] = checkOverlap([a, b], noExc).errors
    expect(err).toContain('title igual')
    expect(err).toContain('h1 igual')
    expect(err).toContain('description igual')
  })
  it('turns a listed pair that still repeats into a warning', () => {
    const a = page('/a', `<p>${uniq('aa', 100)}</p><p>${SHARED_25}</p>`)
    const b = page('/b', `<p>${uniq('bb', 100)}</p><p>${SHARED_25}</p>`)
    const r = checkOverlap([a, b], { exceptions: [{ pair: ['/b', '/a'], subida: 'A99' }] })
    expect(r.errors).toEqual([])
    expect(r.warnings).toEqual([expect.stringContaining('A99')])
  })
  it('fails a listed pair that no longer repeats, asking to remove it', () => {
    const a = page('/a', `<p>${uniq('aa', 100)}</p>`)
    const b = page('/b', `<p>${uniq('bb', 100)}</p>`)
    const r = checkOverlap([a, b], { exceptions: [{ pair: ['/a', '/b'], subida: 'A99' }] })
    expect(r.warnings).toEqual([])
    expect(r.errors).toEqual([expect.stringContaining('tire-o de OVERLAP_EXCEPTIONS')])
  })
  it('fails a listed pair whose page left the sitemap', () => {
    const r = checkOverlap([page('/a', '<p>x</p>')], { exceptions: [{ pair: ['/a', '/sumiu'], subida: 'A99' }] })
    expect(r.errors).toEqual([expect.stringContaining('não está no sitemap')])
  })
  it('names a subida for every real exception', () => {
    for (const e of OVERLAP_EXCEPTIONS) {
      expect(e.pair).toHaveLength(2)
      expect(e.subida).toMatch(/^A\d+$/)
    }
  })
})
