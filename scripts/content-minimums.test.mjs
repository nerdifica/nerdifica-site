import { describe, expect, it } from 'vitest'
import { ARTICLE_WORD_EXCEPTIONS, MIN_WORDS, checkArticleWords, countWords, mainText } from './content-minimums.mjs'

const EXC = [{ path: '/pt-br/x/blog/antigo', subida: 'A99' }]
const NEW = '/pt-br/x/blog/novo'
const OLD = '/pt-br/x/blog/antigo'

describe('MIN_WORDS', () => {
  it('keeps the tool and article minimums', () => {
    expect(MIN_WORDS).toEqual({ tool: 600, article: 900 })
  })
})

describe('mainText + countWords', () => {
  it('counts only the visible words of <main>', () => {
    const html = '<header>fora</header><main><h1>Olá mundo</h1><script>var a = 1</script><!-- x --><p>R$ 1.000,50 e d’água</p></main>'
    expect(countWords(mainText(html))).toBe(6)
  })
  it('counts 900 generated words', () => {
    expect(countWords(mainText(`<main><p>${'palavra '.repeat(900)}</p></main>`))).toBe(900)
  })
})

describe('checkArticleWords', () => {
  it('fails a new short article', () => {
    const r = checkArticleWords([{ url: NEW, words: 899 }, { url: OLD, words: 300 }], EXC)
    expect(r.errors).toEqual([`${NEW}: 899 palavras (< 900)`])
  })
  it('passes a new article with 900 words', () => {
    const r = checkArticleWords([{ url: NEW, words: 900 }, { url: OLD, words: 300 }], EXC)
    expect(r.errors).toEqual([])
  })
  it('turns a short listed article into a warning', () => {
    const r = checkArticleWords([{ url: OLD, words: 300 }], EXC)
    expect(r.errors).toEqual([])
    expect(r.warnings).toHaveLength(1)
    expect(r.warnings[0]).toContain('A99')
  })
  it('fails a listed article that already has 900 words, asking to remove it', () => {
    const r = checkArticleWords([{ url: OLD, words: 900 }], EXC)
    expect(r.warnings).toEqual([])
    expect(r.errors).toHaveLength(1)
    expect(r.errors[0]).toContain('ARTICLE_WORD_EXCEPTIONS')
  })
  it('fails a listed path that is no longer an article of the sitemap', () => {
    const r = checkArticleWords([{ url: NEW, words: 1000 }], EXC)
    expect(r.errors).toHaveLength(1)
    expect(r.errors[0]).toContain(OLD)
  })
  it('names a subida for every real exception', () => {
    for (const e of ARTICLE_WORD_EXCEPTIONS) {
      expect(e.path).toMatch(/^\/pt-br\/[^/]+\/blog\/.+/)
      expect(e.subida).toMatch(/^A\d+$/)
    }
  })
})
