// Pure helpers for the content-length gate (A01), shared by scripts/adsense-phase0-check.mjs
// and its tests. No network, no Nuxt.

/** Minimum words inside <main> (single source for every content-length check). */
export const MIN_WORDS = Object.freeze({ tool: 600, article: 900 })

/**
 * Temporary exceptions to MIN_WORDS.article: articles already live that are still short.
 * Each entry names the release ("subida") that will expand it. The list may only shrink:
 * an entry that already reaches the minimum, or that left the sitemap, fails the check.
 */
export const ARTICLE_WORD_EXCEPTIONS = Object.freeze([
  { path: '/pt-br/financas/blog/como-calcular-juros-compostos', subida: 'A03' },
  { path: '/pt-br/jogos/blog/como-jogar-jogo-da-velha', subida: 'A11' },
  { path: '/pt-br/gerador-de-dados/blog/como-gerar-dados-ficticios-para-testes', subida: 'A14' },
])

/**
 * Temporary exceptions to the repeated-content rule (scripts/content-overlap.mjs), same logic as
 * ARTICLE_WORD_EXCEPTIONS: a pair that still repeats content only warns; a pair that no longer
 * repeats, or whose page left the sitemap, fails until removed. Any new pair fails.
 */
export const OVERLAP_EXCEPTIONS = Object.freeze([
  // FAQ "Quem começa tem vantagem?" in the post and in the guide
  { pair: ['/pt-br/jogos/blog/como-jogar-jogo-da-velha', '/pt-br/jogos/tool/jogo-da-velha'], subida: 'A11' },
  // hub and tool share <title> and <h1> ("Gerador de dados")
  { pair: ['/pt-br/gerador-de-dados', '/pt-br/gerador-de-dados/tool/gerador-de-dados'], subida: 'A14' },
])

/** HTML of <main> (or <article>), '' when there is none. */
export function mainHtml(body) {
  const m = body.match(/<main[\s\S]*?<\/main>/) || body.match(/<article[\s\S]*?<\/article>/)
  return m ? m[0] : ''
}

/** Visible text of <main> (or <article>), without scripts, styles, comments and tags. */
export function mainText(body) {
  const html = mainHtml(body)
  if (!html) return ''
  return html
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, 'x')
}

export const countWords = (text) => (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’.,-]*/gu) || []).length

/**
 * Applies the article minimum to measured pages.
 * @param {{ url: string, words: number }[]} articles every article of the sitemap
 * @param {{ path: string, subida: string }[]} [exceptions]
 * @param {number} [min]
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function checkArticleWords(articles, exceptions = ARTICLE_WORD_EXCEPTIONS, min = MIN_WORDS.article) {
  const errors = []
  const warnings = []
  const byPath = new Map(exceptions.map((e) => [e.path, e]))
  for (const { url, words } of articles) {
    const exception = byPath.get(url)
    if (!exception) {
      if (words < min) errors.push(`${url}: ${words} palavras (< ${min})`)
    } else if (words >= min) {
      errors.push(
        `${url}: já tem ${words} palavras (>= ${min}); tire-o de ARTICLE_WORD_EXCEPTIONS em scripts/content-minimums.mjs`
      )
    } else {
      warnings.push(`${url}: ${words} palavras (< ${min}), exceção temporária até a subida ${exception.subida}`)
    }
  }
  const seen = new Set(articles.map((a) => a.url))
  for (const { path } of exceptions)
    if (!seen.has(path))
      errors.push(`${path}: está em ARTICLE_WORD_EXCEPTIONS mas não é artigo do sitemap; tire-o da lista`)
  return { errors, warnings }
}
