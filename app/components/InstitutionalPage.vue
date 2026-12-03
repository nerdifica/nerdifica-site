<script setup lang="ts">
// Renders content/<locale>/institucional/<slug>.md (about, contact, privacy, terms).
const props = defineProps<{ slug: string }>()

const { locale, t } = useI18n()
const { institutionalCollection, formatDate } = useContentCollections()

const path = `/${locale.value}/institucional/${props.slug}`
const { data: page } = await useAsyncData(path, () =>
  queryCollection(institutionalCollection.value).path(path).first()
)
if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

useSeoMeta({
  title: page.value.title,
  description: page.value.description,
})
</script>

<template>
  <main v-if="page" class="mx-auto max-w-3xl px-6 py-16">
    <AppBreadcrumb :items="[{ name: t('nav.home'), to: `/${locale}` }, { name: page.title }]" />
    <h1 class="font-display text-3xl font-bold text-ink-950 md:text-4xl">{{ page.title }}</h1>
    <p v-if="page.updatedAt" class="mt-2 text-sm text-ink-700">
      {{ t('institutional.updatedAt') }}
      <time :datetime="page.updatedAt">{{ formatDate(page.updatedAt) }}</time>
    </p>
    <ContentRenderer
      :value="page"
      class="prose prose-neutral mt-8 max-w-none prose-headings:font-display prose-a:text-primary-700 prose-a:no-underline hover:prose-a:underline dark:prose-invert dark:prose-a:text-primary-300"
    />
  </main>
</template>
