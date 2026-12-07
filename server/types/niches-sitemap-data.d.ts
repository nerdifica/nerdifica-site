import type { NicheConfig, ToolConfig } from '~/types/niche'

declare module '#niches-sitemap-data' {
  export const niches: NicheConfig[]
  export const tools: Array<Omit<ToolConfig, 'component'>>
  export const enabledLocales: string[]
  /** pt-br article paths, e.g. /pt-br/financas/blog/como-calcular-juros-compostos. */
  export const blogPaths: string[]
  /** pt-br pages outside the niches, e.g. /pt-br/sobre, /pt-br/autor/nerdifica. */
  export const staticPaths: string[]
}