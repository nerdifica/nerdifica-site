<script setup lang="ts">
const route = useRoute()
const { locale, t } = useI18n()
const { getNicheBySlug } = useNiches()
const { blogCollection } = useContentCollections()

const niche = getNicheBySlug(locale.value, route.params.niche as string)
if (!niche) {
  throw createError({ statusCode: 404, statusMessage: 'Niche not found' })
}

const { data: articles } = await useAsyncData(`blog-list-${locale.value}-${niche.id}`, () =>
  queryCollection(blogCollection.value)
    .where('niche', '=', niche.id)
    .order('publishedAt', 'DESC')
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
  title: t('niche.blogTitle', { niche: niche.name[locale.value] }),
  description: t('niche.blogDescription', { niche: niche.name[locale.value] }),
})
</script>

<template>
  <main class="mx-auto max-w-6xl px-6 py-16">
    <AppBreadcrumb
      :items="[
        { name: t('nav.home'), to: `/${locale}` },
        { name: niche.name[locale], to: `/${locale}/${niche.slug[locale]}` },
        { name: t('niche.articles') },
      ]"
    />
    <h1 class="font-display text-3xl font-extrabold tracking-tight text-ink-950 md:text-4xl">
      {{ t('niche.blogTitle', { niche: niche.name[locale] }) }}
    </h1>
    <p class="mt-3 max-w-2xl text-ink-700">
      {{ t('niche.blogDescription', { niche: niche.name[locale] }) }}
    </p>

    <div v-if="articles?.length" class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <BlogArticleCard v-for="article in articles" :key="article.path" :article="article" />
    </div>
    <p v-else class="mt-8 text-ink-700">{{ t('niche.noArticles') }}</p>
  </main>
</template>
