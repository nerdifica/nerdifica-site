<script setup lang="ts">
const route = useRoute()
const { locale } = useI18n()
const { getNicheBySlug, getToolBySlug } = useNiches()

const niche = getNicheBySlug(locale.value, route.params.niche as string)
if (!niche) {
  throw createError({ statusCode: 404, statusMessage: 'Niche not found' })
}

const tool = getToolBySlug(locale.value, niche.id, route.params.tool as string)
if (!tool) {
  throw createError({ statusCode: 404, statusMessage: 'Tool not found' })
}

const { guidesCollection, authorsCollection } = useContentCollections()
const guidePath = `/${locale.value}/${niche.slug[locale.value]}/tools/${tool.slug[locale.value]}`
// Long-form guide (markdown), rendered on the server outside <ClientOnly>. Optional per locale.
const { data: guide } = await useAsyncData(`guide-${guidePath}`, () =>
  queryCollection(guidesCollection.value).path(guidePath).first()
)

// Byline only when there is a guide: the author signs the written content, not the widget.
const authorPath = guide.value ? `/${locale.value}/autor/${guide.value.author}` : ''
const { data: author } = await useAsyncData(`author-${authorPath || 'none'}`, () =>
  authorPath ? queryCollection(authorsCollection.value).path(authorPath).first() : Promise.resolve(null)
)

const faq = computed(() =>
  guide.value?.faq?.length
    ? guide.value.faq
    : tool.faq.map((f) => ({ question: f.question[locale.value], answer: f.answer[locale.value] }))
)

const ToolComponent = defineAsyncComponent(tool.component as never)

// A variable, not a literal in the call: the parameter type only lists the enabled locales, and
// es/en stay here for when they come back (NUXT_ENABLED_LOCALES).
const i18nParams = {
  'pt-br': { niche: niche.slug['pt-br'], tool: tool.slug['pt-br'] },
  es: { niche: niche.slug.es, tool: tool.slug.es },
  en: { niche: niche.slug.en, tool: tool.slug.en },
}
const setI18nParams = useSetI18nParams()
setI18nParams(i18nParams)

useSeoMeta({
  title: tool.name[locale.value],
  description: tool.description[locale.value],
})
</script>

<template>
  <main class="mx-auto max-w-3xl px-6 py-16">
    <AppBreadcrumb
      :items="[
        { name: $t('nav.home'), to: `/${locale}` },
        { name: niche.name[locale], to: `/${locale}/${niche.slug[locale]}` },
        { name: tool.name[locale] },
      ]"
    />
    <h1 class="font-display text-3xl font-extrabold tracking-tight text-ink-950 md:text-4xl">
      {{ tool.name[locale] }}
    </h1>
    <p class="mt-3 text-ink-700">{{ tool.description[locale] }}</p>
    <BlogArticleByline
      v-if="guide && author"
      :author-name="author.name"
      :author-path="authorPath"
      :updated-at="guide.updatedAt"
    />
    <p
      v-if="tool.notice"
      role="note"
      data-notice="tool-notice"
      class="notice mt-4"
    >
      {{ tool.notice[locale] }}
    </p>

    <div class="card mt-8 p-6">
      <ClientOnly>
        <component :is="ToolComponent" />
      </ClientOnly>
    </div>

    <article v-if="guide" data-tool-guide class="mt-12">
      <ContentRenderer
        :value="guide"
        class="prose prose-nerd max-w-none"
      />
    </article>

    <SourcesList :sources="guide?.sources ?? []" />

    <ToolFaq class="mt-12" :faq="faq" />

    <AdSlot ad-slot="tool-bottom" class="mt-12" />
  </main>
</template>