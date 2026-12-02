<script setup lang="ts">
const route = useRoute()
const { locale, t } = useI18n()
const { getNicheBySlug } = useNiches()
const { blogCollection, authorsCollection } = useContentCollections()

const niche = getNicheBySlug(locale.value, route.params.niche as string)
if (!niche) {
  throw createError({ statusCode: 404, statusMessage: 'Niche not found' })
}

const slug = Array.isArray(route.params.slug) ? route.params.slug.join('/') : route.params.slug
const path = `/${locale.value}/${route.params.niche}/blog/${slug}`

const { data: article } = await useAsyncData(path, () =>
  queryCollection(blogCollection.value).path(path).first()
)

if (!article.value) {
  throw createError({ statusCode: 404, statusMessage: 'Article not found' })
}

const authorPath = `/${locale.value}/autor/${article.value.author}`
const { data: author } = await useAsyncData(`author-${authorPath}`, () =>
  queryCollection(authorsCollection.value).path(authorPath).first()
)
const authorName = computed(() => author.value?.name ?? article.value?.author ?? '')

// Articles exist only in the locale they were written in: declare just this locale so that no
// alternate (hreflang) links to missing translations are emitted, even if es/en are re-enabled.
const setI18nParams = useSetI18nParams()
setI18nParams({ [locale.value]: { niche: route.params.niche, slug: route.params.slug } })

useSeoMeta({
  title: article.value.title,
  description: article.value.description,
})

const site = 'https://nerdifica.com'
useSchemaOrg([
  defineArticle({
    '@type': 'Article',
    headline: article.value.title,
    description: article.value.description,
    datePublished: article.value.publishedAt,
    dateModified: article.value.updatedAt ?? article.value.publishedAt,
    author: { name: authorName.value, url: `${site}${authorPath}` },
  }),
])
</script>

<template>
  <article v-if="article" class="mx-auto max-w-3xl px-6 py-16">
    <AppBreadcrumb
      :items="[
        { name: t('nav.home'), to: `/${locale}` },
        { name: niche.name[locale], to: `/${locale}/${niche.slug[locale]}` },
        { name: t('niche.articles'), to: `/${locale}/${niche.slug[locale]}/blog` },
        { name: article.title },
      ]"
    />
    <h1 class="font-display text-3xl font-bold text-ink-950 md:text-4xl">{{ article.title }}</h1>
    <BlogArticleByline
      :author-name="authorName"
      :author-path="authorPath"
      :published-at="article.publishedAt"
      :updated-at="article.updatedAt"
    />
    <p
      v-if="niche.notice"
      role="note"
      data-notice="niche-notice"
      class="mt-4 rounded-control border border-border bg-surface px-4 py-3 text-sm text-ink-700"
    >
      {{ niche.notice[locale] }}
    </p>
    <ContentRenderer
      :value="article"
      class="prose prose-neutral mt-8 max-w-none prose-headings:font-display prose-a:text-primary-700 prose-a:no-underline hover:prose-a:underline dark:prose-invert dark:prose-a:text-primary-300"
    />

    <SourcesList :sources="article.sources ?? []" />

    <ToolFaq class="mt-12" :faq="article.faq ?? []" />

    <BlogAuthorBio
      :name="authorName"
      :bio="author?.description ?? ''"
      :role="author?.role"
      :path="authorPath"
    />

    <AdSlot ad-slot="blog-bottom" class="mt-12" />
  </article>
</template>
