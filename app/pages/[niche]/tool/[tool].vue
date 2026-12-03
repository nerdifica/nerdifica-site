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

const { guidesCollection } = useContentCollections()
const guidePath = `/${locale.value}/${niche.slug[locale.value]}/tools/${tool.slug[locale.value]}`
// Long-form guide (markdown), rendered on the server outside <ClientOnly>. Optional per locale.
const { data: guide } = await useAsyncData(`guide-${guidePath}`, () =>
  queryCollection(guidesCollection.value).path(guidePath).first()
)

const faq = computed(() =>
  guide.value?.faq?.length
    ? guide.value.faq
    : tool.faq.map((f) => ({ question: f.question[locale.value], answer: f.answer[locale.value] }))
)

const ToolComponent = defineAsyncComponent(tool.component as never)

const setI18nParams = useSetI18nParams()
setI18nParams({
  'pt-br': { niche: niche.slug['pt-br'], tool: tool.slug['pt-br'] },
  es: { niche: niche.slug.es, tool: tool.slug.es },
  en: { niche: niche.slug.en, tool: tool.slug.en },
})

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
    <h1 class="font-display text-3xl font-bold text-ink-950 md:text-4xl">
      {{ tool.name[locale] }}
    </h1>
    <p class="mt-3 text-ink-700">{{ tool.description[locale] }}</p>
    <p
      v-if="tool.notice"
      role="note"
      data-notice="tool-notice"
      class="mt-4 rounded-control border border-border bg-surface px-4 py-3 text-sm text-ink-700"
    >
      {{ tool.notice[locale] }}
    </p>

    <div class="mt-8 rounded-card border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
      <ClientOnly>
        <component :is="ToolComponent" />
      </ClientOnly>
    </div>

    <article v-if="guide" data-tool-guide class="mt-12">
      <ContentRenderer
        :value="guide"
        class="prose prose-neutral max-w-none prose-headings:font-display prose-a:text-primary-700 prose-a:no-underline hover:prose-a:underline dark:prose-invert dark:prose-a:text-primary-300"
      />
    </article>

    <SourcesList :sources="guide?.sources ?? []" />

    <ToolFaq class="mt-12" :faq="faq" />

    <AdSlot ad-slot="tool-bottom" class="mt-12" />
  </main>
</template>