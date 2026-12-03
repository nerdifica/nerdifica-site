import type { Locale } from '~/types/niche'

const blog = { 'pt-br': 'blog_ptbr', es: 'blog_es', en: 'blog_en' } as const
const guides = { 'pt-br': 'guides_ptbr', es: 'guides_es', en: 'guides_en' } as const
const authors = { 'pt-br': 'authors_ptbr', es: 'authors_es', en: 'authors_en' } as const

const institutional = {
  'pt-br': 'institutional_ptbr',
  es: 'institutional_es',
  en: 'institutional_en',
} as const

const intlLocale: Record<Locale, string> = { 'pt-br': 'pt-BR', es: 'es-ES', en: 'en-US' }

/** Content collection names and date formatting for the current locale. */
export function useContentCollections() {
  const { locale } = useI18n()

  const currentLocale = computed(() => locale.value as Locale)

  // Dates are plain ISO days (YYYY-MM-DD): format in UTC so SSR and client always agree.
  function formatDate(iso: string) {
    return new Intl.DateTimeFormat(intlLocale[currentLocale.value], {
      dateStyle: 'long',
      timeZone: 'UTC',
    }).format(new Date(`${iso}T00:00:00Z`))
  }

  return {
    blogCollection: computed(() => blog[currentLocale.value] ?? blog['pt-br']),
    guidesCollection: computed(() => guides[currentLocale.value] ?? guides['pt-br']),
    authorsCollection: computed(() => authors[currentLocale.value] ?? authors['pt-br']),
    institutionalCollection: computed(() => institutional[currentLocale.value] ?? institutional['pt-br']),
    formatDate,
  }
}
