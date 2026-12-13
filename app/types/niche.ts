export type Locale = 'pt-br' | 'es' | 'en'

export type LocalizedText = Record<Locale, string>

export interface NicheConfig {
  id: string
  icon: string
  slug: LocalizedText
  /** Slugs the niche had before, in any locale: their URLs answer 301 (server/lib/locale-redirect.ts). */
  previousSlugs?: string[]
  name: LocalizedText
  description: LocalizedText
  /** Fixed educational notice shown on the niche's articles (e.g. finance: not investment advice). */
  notice?: LocalizedText
}

export interface ToolFaqEntry {
  question: LocalizedText
  answer: LocalizedText
}

export interface ToolConfig {
  id: string
  nicheId: string
  slug: LocalizedText
  name: LocalizedText
  description: LocalizedText
  keywords: Record<Locale, string[]>
  faq: ToolFaqEntry[]
  /** Always-visible notice rendered above the tool (SSR, no click needed). */
  notice?: LocalizedText
  component: () => Promise<unknown>
}