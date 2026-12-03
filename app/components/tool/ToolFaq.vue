<script setup lang="ts">
const props = defineProps<{
  faq: { question: string; answer: string }[]
}>()

const faqJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: props.faq.map((entry) => ({
    '@type': 'Question',
    name: entry.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: entry.answer,
    },
  })),
}))

useHead(() => ({
  script: props.faq.length
    ? [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify(faqJsonLd.value),
        },
      ]
    : [],
}))
</script>

<template>
  <section v-if="faq.length">
    <h2 class="section-title">{{ $t('tool.faq') }}</h2>
    <div class="card mt-5 divide-y divide-border">
      <details v-for="(entry, index) in faq" :key="index" class="group p-5">
        <summary
          class="flex cursor-pointer list-none items-center justify-between gap-4 rounded-control font-medium text-ink-950 transition-colors marker:content-none hover:text-primary-400 [&::-webkit-details-marker]:hidden"
        >
          {{ entry.question }}
          <Icon
            name="i-heroicons-chevron-down"
            class="h-5 w-5 shrink-0 text-primary-500 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <p class="mt-2 text-sm text-ink-700">{{ entry.answer }}</p>
      </details>
    </div>
  </section>
</template>