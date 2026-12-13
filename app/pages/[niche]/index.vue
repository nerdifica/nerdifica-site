<script setup lang="ts">
const route = useRoute()
const { locale, t } = useI18n()
const { blogCollection } = useContentCollections()
const { getNicheBySlug, getToolsByNiche } = useNiches()

const niche = getNicheBySlug(locale.value, route.params.niche as string)
if (!niche) {
  throw createError({ statusCode: 404, statusMessage: 'Niche not found' })
}

const tools = getToolsByNiche(niche.id)

const { data: articles } = await useAsyncData(`niche-articles-${locale.value}-${niche.id}`, () =>
  queryCollection(blogCollection.value)
    .where('niche', '=', niche.id)
    .order('publishedAt', 'DESC')
    .limit(6)
    .all()
)

// A variable, not a literal in the call: the parameter type only lists the enabled locales, and
// es/en stay here for when they come back (NUXT_ENABLED_LOCALES).
const i18nParams = {
  'pt-br': { niche: niche.slug['pt-br'] },
  es: { niche: niche.slug.es },
  en: { niche: niche.slug.en },
}
const setI18nParams = useSetI18nParams()
setI18nParams(i18nParams)

useSeoMeta({
  title: niche.name[locale.value],
  description: niche.description[locale.value],
})
</script>

<template>
  <main class="mx-auto max-w-6xl px-6 py-16">
    <AppBreadcrumb
      :items="[{ name: t('nav.home'), to: `/${locale}` }, { name: niche.name[locale] }]"
    />
    <h1 class="font-display text-3xl font-extrabold tracking-tight text-ink-950 md:text-4xl">
      {{ niche.name[locale] }}
    </h1>
    <p class="mt-3 max-w-2xl text-ink-700">{{ niche.description[locale] }}</p>

    <section class="mt-12">
      <SectionTitle>{{ t('niche.tools') }}</SectionTitle>
      <div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <ToolCard
          v-for="tool in tools"
          :key="tool.id"
          :to="`/${locale}/${niche.slug[locale]}/tool/${tool.slug[locale]}`"
          :name="tool.name[locale]"
          :description="tool.description[locale]"
          :category="niche.name[locale]"
          :icon="niche.icon"
        />
      </div>
    </section>

    <section class="mt-16">
      <SectionTitle
        :link-to="`/${locale}/${niche.slug[locale]}/blog`"
        :link-label="t('niche.allArticles')"
      >
        {{ t('niche.articles') }}
      </SectionTitle>
      <div v-if="articles?.length" class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <BlogArticleCard v-for="article in articles" :key="article.path" :article="article" />
      </div>
      <p v-else class="mt-5 text-ink-700">{{ t('niche.noArticles') }}</p>
    </section>

    <AdSlot ad-slot="niche-bottom" class="mt-12" />
  </main>
</template>