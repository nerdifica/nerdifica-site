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
    ...(author.value.image ? { image: `https://nerdifica.com${author.value.image}-640.jpg` } : {}),
  }),
])
</script>

<template>
  <main v-if="author" class="mx-auto max-w-3xl px-6 py-16">
    <AppBreadcrumb
      :items="[{ name: t('nav.home'), to: `/${locale}` }, { name: author.name }]"
    />
    <div class="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:gap-8 sm:text-left">
      <AuthorAvatar v-if="author.image" :src="author.image" :alt="author.name" :size="176" eager />
      <div>
        <h1 class="font-display text-3xl font-extrabold tracking-tight text-ink-950 md:text-4xl">{{ author.name }}</h1>
        <p v-if="author.role" class="mt-3"><span class="pill">{{ author.role }}</span></p>
      </div>
    </div>
    <ContentRenderer
      :value="author"
      class="prose prose-nerd mt-6 max-w-none"
    />

    <section v-if="articles?.length" class="mt-12">
      <SectionTitle>
        {{ t('article.authorArticles', { name: author.name }) }}
      </SectionTitle>
      <div class="mt-6 grid gap-5 sm:grid-cols-2">
        <BlogArticleCard v-for="article in articles" :key="article.path" :article="article" />
      </div>
    </section>
  </main>
</template>
