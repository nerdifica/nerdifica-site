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

    <ToolFaq
      class="mt-12"
      :faq="tool.faq.map((f) => ({ question: f.question[locale], answer: f.answer[locale] }))"
    />

    <AdSlot ad-slot="tool-bottom" class="mt-12" />
  </main>
</template>