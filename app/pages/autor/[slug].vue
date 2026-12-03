<script setup lang="ts">
const route = useRoute()
const { locale, t } = useI18n()
const { authorsCollection, blogCollection } = useContentCollections()

const slug = route.params.slug as string
const path = `/${locale.value}/autor/${slug}`

const { data: author } = await useAsyncData(path, () =>
  queryCollection(authorsCollection.value).path(path).first()
)
if (!author.value) {
  throw createError({ statusCode: 404, statusMessage: 'Author not found' })
}

const { data: articles } = await useAsyncData(`author-articles-${path}`, () =>
  queryCollection(blogCollection.value).where('author', '=', slug).order('publishedAt', 'DESC').all()
)

const setI18nParams = useSetI18nParams()
setI18nParams({ [locale.value]: { slug } })

useSeoMeta({
  title: author.value.name,
  description: author.value.description,
})

useSchemaOrg([
  definePerson({
    name: author.value.name,
    url: `https://nerdifica.com${path}`,
    description: author.value.description,
  }),
])
</script>

<template>
  <main v-if="author" class="mx-auto max-w-3xl px-6 py-16">
    <AppBreadcrumb
      :items="[{ name: t('nav.home'), to: `/${locale}` }, { name: author.name }]"
    />
    <h1 class="font-display text-3xl font-bold text-ink-950 md:text-4xl">{{ author.name }}</h1>
    <p v-if="author.role" class="mt-2 text-ink-700">{{ author.role }}</p>
    <ContentRenderer
      :value="author"
      class="prose prose-neutral mt-6 max-w-none dark:prose-invert"
    />

    <section v-if="articles?.length" class="mt-12">
      <h2 class="font-display text-xl font-semibold text-ink-950">
        {{ t('article.authorArticles', { name: author.name }) }}
      </h2>
      <div class="mt-5 grid gap-5 sm:grid-cols-2">
        <BlogArticleCard v-for="article in articles" :key="article.path" :article="article" />
      </div>
    </section>
  </main>
</template>
