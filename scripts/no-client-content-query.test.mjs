import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'

const stripComments = (code) => code.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|\/\/.*$/gm, '')

// See app/composables/useContent.ts: content queries in app/ run SQLite in the visitor's browser.
it('app/ never queries Nuxt Content directly', () => {
  const appDir = fileURLToPath(new URL('../app', import.meta.url))
  const files = readdirSync(appDir, { recursive: true }).filter((file) => /\.(vue|ts)$/.test(file))
  expect(files.length).toBeGreaterThan(0)
  const offenders = files.filter((file) =>
    /\b(?:queryCollection\w*|useSearchCollection)\b/.test(
      stripComments(readFileSync(join(appDir, file), 'utf8'))
    )
  )
  expect(offenders).toEqual([])
})
