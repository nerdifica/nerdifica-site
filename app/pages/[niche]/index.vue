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

const setI18nParams = useSetI18nParams()
setI18nParams({
  'pt-br': { niche: niche.slug['pt-br'] },
  es: { niche: niche.slug.es },
  en: { niche: niche.slug.en },
})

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
    <h1 class="font-display text-3xl font-bold text-ink-950 md:text-4xl">
      {{ niche.name[locale] }}
    </h1>
    <p class="mt-3 max-w-2xl text-ink-700">{{ niche.description[locale] }}</p>

    <h2 class="font-display mt-12 text-xl font-semibold text-ink-950">
      {{ t('niche.tools') }}
    </h2>
    <div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <NuxtLink
        v-for="tool in tools"
        :key="tool.id"
        :to="`/${locale}/${niche.slug[locale]}/tool/${tool.slug[locale]}`"
        class="group rounded-card border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-[0_4px_20px_rgba(0,93,254,0.10)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.3)] dark:hover:shadow-[0_4px_20px_rgba(0,93,254,0.18)]"
      >
        <h3 class="font-display font-semibold text-ink-950 group-hover:text-primary-600 dark:group-hover:text-primary-400">
          {{ tool.name[locale] }}
        </h3>
        <p class="mt-2 text-sm text-ink-700">{{ tool.description[locale] }}</p>
      </NuxtLink>
    </div>

    <section class="mt-16">
      <div class="flex items-baseline justify-between gap-4">
        <h2 class="font-display text-xl font-semibold text-ink-950">{{ t('niche.articles') }}</h2>
        <NuxtLink
          :to="`/${locale}/${niche.slug[locale]}/blog`"
          class="text-sm text-primary-700 hover:underline dark:text-primary-300"
        >
          {{ t('niche.allArticles') }}
        </NuxtLink>
      </div>
      <div v-if="articles?.length" class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <BlogArticleCard v-for="article in articles" :key="article.path" :article="article" />
      </div>
      <p v-else class="mt-5 text-ink-700">{{ t('niche.noArticles') }}</p>
    </section>

    <AdSlot ad-slot="niche-bottom" class="mt-12" />
  </main>
</template>