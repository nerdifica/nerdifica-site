import { defineCollection, defineContentConfig, z } from '@nuxt/content'

const faqSchema = z
  .array(
    z.object({
      question: z.string(),
      answer: z.string(),
    })
  )
  .default([])

const sourcesSchema = z
  .array(
    z.object({
      title: z.string(),
      url: z.string(),
    })
  )
  .default([])

const articleSchema = z.object({
  title: z.string(),
  description: z.string(),
  niche: z.string(),
  keywords: z.array(z.string()).default([]),
  faq: faqSchema,
  publishedAt: z.string(),
  updatedAt: z.string().optional(),
  // Slug of an author page (content/<locale>/autor/<slug>.md).
  author: z.string().default('nerdifica'),
  // Official/primary references, rendered as a "Fontes" section when present.
  sources: sourcesSchema,
  // Marks text drafted by an agent that still needs human review (see adsense/03-fase0-execucao.md).
  draft_review: z.boolean().optional(),
})

// Long-form guide of a tool, rendered server-side on the tool page. The file name is the tool slug
// in that locale: content/<locale>/<niche>/tools/<tool-slug>.md. Its `faq` replaces the short FAQ
// from the tool config (one FAQ block per page, no duplicated FAQPage JSON-LD).
const guideSchema = z.object({
  title: z.string(),
  description: z.string(),
  faq: faqSchema,
  sources: sourcesSchema,
  updatedAt: z.string().optional(),
  // Slug of the author page (content/<locale>/autor/<slug>.md), shown in the tool page byline.
  author: z.string().default('nerdifica'),
  draft_review: z.boolean().optional(),
})

const authorSchema = z.object({
  title: z.string(),
  // Display name and short bio (shown in the byline box); the markdown body is the long bio.
  name: z.string(),
  description: z.string(),
  role: z.string().optional(),
  // Photo base path in public/ without size/extension (see AuthorAvatar.vue).
  image: z.string().optional(),
  draft_review: z.boolean().optional(),
})

// Institutional pages (about, contact, privacy, terms): content/<locale>/institucional/<slug>.md,
// served at /<locale>/<slug> by thin pages in app/pages that render <InstitutionalPage>.
const institutionalSchema = z.object({
  title: z.string(),
  description: z.string(),
  // ISO day (YYYY-MM-DD) of the last substantive edit; shown on the page when present.
  updatedAt: z.string().optional(),
  draft_review: z.boolean().optional(),
})

export default defineContentConfig({
  collections: {
    institutional_ptbr: defineCollection({
      type: 'page',
      source: 'pt-br/institucional/*.md',
      schema: institutionalSchema,
    }),
    institutional_es: defineCollection({
      type: 'page',
      source: 'es/institucional/*.md',
      schema: institutionalSchema,
    }),
    institutional_en: defineCollection({
      type: 'page',
      source: 'en/institucional/*.md',
      schema: institutionalSchema,
    }),
    blog_ptbr: defineCollection({
      type: 'page',
      source: 'pt-br/*/blog/**/*.md',
      schema: articleSchema,
    }),
    blog_es: defineCollection({
      type: 'page',
      source: 'es/*/blog/**/*.md',
      schema: articleSchema,
    }),
    blog_en: defineCollection({
      type: 'page',
      source: 'en/*/blog/**/*.md',
      schema: articleSchema,
    }),
    guides_ptbr: defineCollection({
      type: 'page',
      source: 'pt-br/*/tools/**/*.md',
      schema: guideSchema,
    }),
    guides_es: defineCollection({
      type: 'page',
      source: 'es/*/tools/**/*.md',
      schema: guideSchema,
    }),
    guides_en: defineCollection({
      type: 'page',
      source: 'en/*/tools/**/*.md',
      schema: guideSchema,
    }),
    authors_ptbr: defineCollection({
      type: 'page',
      source: 'pt-br/autor/*.md',
      schema: authorSchema,
    }),
    authors_es: defineCollection({
      type: 'page',
      source: 'es/autor/*.md',
      schema: authorSchema,
    }),
    authors_en: defineCollection({
      type: 'page',
      source: 'en/autor/*.md',
      schema: authorSchema,
    }),
  },
})
