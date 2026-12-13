// Virtual module built in nuxt.config.ts. The import stays inside the block: at the top level it
// would turn this file into a module and the declaration into an augmentation of a module that
// TypeScript can't find. In shared/ because the app and the server type projects both read it.
declare module '#niches-sitemap-data' {
  import type { NicheConfig, ToolConfig } from '~/types/niche'

  export const niches: NicheConfig[]
  export const tools: Array<Omit<ToolConfig, 'component'>>
  export const enabledLocales: string[]
  /** pt-br article paths, e.g. /pt-br/financas/blog/como-calcular-juros-compostos. */
  export const blogPaths: string[]
  /** pt-br pages outside the niches, e.g. /pt-br/sobre, /pt-br/autor/nerdifica. */
  export const staticPaths: string[]
}