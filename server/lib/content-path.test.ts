import { describe, expect, it } from 'vitest'
import { contentPathFromFile } from './content-path'

describe('contentPathFromFile', () => {
  it('drops the extension and keeps plain names', () => {
    expect(contentPathFromFile('como-calcular-juros-compostos.md')).toBe(
      'como-calcular-juros-compostos'
    )
  })

  it('normalizes Windows separators and keeps subfolders', () => {
    expect(contentPathFromFile('guias\\juros\\taxa.md')).toBe('guias/juros/taxa')
  })

  it('drops numeric ordering prefixes, like @nuxt/content', () => {
    expect(contentPathFromFile('1.guias/2.taxa-equivalente.md')).toBe('guias/taxa-equivalente')
  })

  it('maps index.md to its folder', () => {
    expect(contentPathFromFile('guias/index.md')).toBe('guias')
    expect(contentPathFromFile('index.md')).toBe('')
  })

  it('returns NFC so it matches decoded request paths', () => {
    const nfd = 'introdução.md'
    expect(contentPathFromFile(nfd)).toBe('introdução')
    expect(contentPathFromFile(nfd)).toBe(decodeURIComponent(encodeURIComponent('introdução')))
  })
})
