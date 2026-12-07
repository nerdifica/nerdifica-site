<script setup lang="ts">
const { locale, t } = useI18n()
const { getAllNiches, getAllTools, getNicheById } = useNiches()
const appConfig = useAppConfig()

const niches = getAllNiches()

// Today this equals "all tools" (only 3 exist); revisit curation/slicing
// once the catalog grows past what fits nicely in one grid.
const featuredTools = computed(() =>
  getAllTools().map((tool) => ({
    tool,
    niche: getNicheById(tool.nicheId)!,
  }))
)

const collectionByLocale: Record<string, 'blog_ptbr' | 'blog_es' | 'blog_en'> = {
  'pt-br': 'blog_ptbr',
  es: 'blog_es',
  en: 'blog_en',
}

const { data: latestArticles } = await useAsyncData(
  () => `home-latest-articles-${locale.value}`,
  () =>
    queryCollection(collectionByLocale[locale.value] ?? 'blog_ptbr')
      .order('publishedAt', 'DESC')
      .limit(3)
      .all(),
  { watch: [locale] }
)

// Hero H1 is the site tagline; the word "nerd" gets the orange highlight (present in every locale).
const taglineParts = computed(() =>
  appConfig.site.tagline[locale.value]
    .split(/(nerd)/i)
    .filter(Boolean)
    .map((text) => ({ text, highlight: /^nerd$/i.test(text) }))
)
const nicheNames = computed(() => niches.map((niche) => niche.name[locale.value]).join(' · '))

const pageTitle = `${appConfig.site.name} — ${appConfig.site.tagline[locale.value]}`

useSeoMeta({
  // The site-wide title template already appends " | Nerdifica"; repeating the name here gave
  // "Nerdifica — Seu universo nerd! | Nerdifica".
  title: appConfig.site.tagline[locale.value],
  description: t('home.subheadline'),
  ogTitle: pageTitle,
  ogDescription: t('home.subheadline'),
})

useSchemaOrg([
  defineWebSite({
    name: appConfig.site.name,
    url: `https://${appConfig.site.domain}`,
  }),
  defineOrganization({
    name: appConfig.site.name,
    logo: 'https://nerdifica.com/brand/nerdifica-cat-384.png',
  }),
])
</script>

<template>
  <main>
    <section class="relative overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_35%,rgb(248_122_2/0.16),transparent_55%)]"
      />
      <div
        class="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pt-14 pb-10 md:pt-20 lg:grid-cols-[1.15fr_1fr]"
      >
        <div>
          <p class="badge">
            <Icon name="i-heroicons-code-bracket" class="h-4 w-4 shrink-0" aria-hidden="true" />
            {{ nicheNames }}
          </p>
          <h1
            class="mt-6 font-display text-4xl leading-[1.1] font-extrabold tracking-tight text-ink-950 sm:text-5xl lg:text-6xl"
          >
            <template v-for="(part, index) in taglineParts" :key="index"
              ><span v-if="part.highlight" class="text-highlight">{{ part.text }}</span
              ><template v-else>{{ part.text }}</template></template
            >
          </h1>
          <p class="mt-5 max-w-xl text-lg text-ink-700">
            {{ t('home.subheadline') }}
          </p>
          <div class="mt-8 flex flex-wrap gap-4">
            <a href="#home-tools" class="btn btn-primary">
              {{ t('home.exploreTools') }}
              <Icon name="i-heroicons-arrow-right" class="h-4 w-4" aria-hidden="true" />
            </a>
            <a v-if="latestArticles?.length" href="#home-articles" class="btn btn-secondary">
              <Icon name="i-heroicons-book-open" class="h-4 w-4 text-primary-500" aria-hidden="true" />
              {{ t('home.readArticles') }}
            </a>
          </div>
        </div>

        <div class="relative mx-auto aspect-[6/5] w-full max-w-[22rem] sm:max-w-md">
          <svg
            viewBox="0 0 480 400"
            class="hero-hex absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <linearGradient id="hero-hex-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#1d1f24" />
                <stop offset="1" stop-color="#0e0e11" />
              </linearGradient>
            </defs>
            <polygon
              points="125,14 355,14 466,200 355,386 125,386 14,200"
              fill="url(#hero-hex-fill)"
              stroke="#f87a02"
              stroke-width="3"
              stroke-linejoin="round"
            />
          </svg>
          <img
            src="/brand/nerdifica-cat-384.png"
            srcset="/brand/nerdifica-cat-384.png 384w, /brand/nerdifica-cat-776.png 776w"
            sizes="(min-width: 640px) 280px, 220px"
            width="384"
            height="365"
            alt=""
            fetchpriority="high"
            class="absolute top-1/2 left-1/2 h-auto w-[62%] -translate-x-1/2 -translate-y-1/2"
          />
        </div>
      </div>

      <div class="relative mx-auto max-w-6xl px-6 pb-12">
        <div
          class="grid divide-y divide-border border-t border-border pt-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
        >
          <NuxtLink
            v-for="niche in niches"
            :key="niche.id"
            :to="`/${locale}/${niche.slug[locale]}`"
            class="group flex items-start gap-4 rounded-control px-2 py-4 sm:px-5"
          >
            <Icon :name="niche.icon" class="mt-0.5 h-8 w-8 shrink-0 text-primary-500" aria-hidden="true" />
            <div>
              <h2
                class="font-display text-base font-semibold text-ink-950 transition-colors group-hover:text-primary-400"
              >
                {{ niche.name[locale] }}
              </h2>
              <p class="mt-1 text-sm text-ink-700">{{ niche.description[locale] }}</p>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <div class="mx-auto max-w-6xl px-6">
      <section id="home-tools" class="mt-16 scroll-mt-24">
        <SectionTitle>{{ t('home.popularTools') }}</SectionTitle>
        <div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <ToolCard
            v-for="{ tool, niche } in featuredTools"
            :key="tool.id"
            :to="`/${locale}/${niche.slug[locale]}/tool/${tool.slug[locale]}`"
            :name="tool.name[locale]"
            :description="tool.description[locale]"
            :category="niche.name[locale]"
            :icon="niche.icon"
          />
        </div>
      </section>

      <section
        v-if="latestArticles && latestArticles.length > 0"
        id="home-articles"
        class="mt-16 scroll-mt-24"
      >
        <SectionTitle>{{ t('home.latestArticles') }}</SectionTitle>
        <div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <BlogArticleCard v-for="article in latestArticles" :key="article.path" :article="article" />
        </div>
      </section>

      <AdSlot ad-slot="home-bottom" class="mt-16" />
    </div>
  </main>
</template>
