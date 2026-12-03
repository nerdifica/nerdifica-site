<script setup lang="ts">
const props = defineProps<{
  article: {
    path: string
    title: string
    description: string
    niche?: string
  }
}>()

const { locale } = useI18n()
const { getNicheById } = useNiches()

// Articles have no cover photo: a dark gradient band with the niche icon stands in for it.
const niche = computed(() => (props.article.niche ? getNicheById(props.article.niche) : undefined))
</script>

<template>
  <NuxtLink :to="article.path" class="group card card-link flex flex-col overflow-hidden">
    <div
      class="relative flex h-32 items-center justify-center border-b border-border bg-[radial-gradient(ellipse_at_70%_30%,rgb(248_122_2/0.18),transparent_65%),linear-gradient(135deg,var(--color-elevated),var(--color-bg))]"
    >
      <span v-if="niche" class="pill absolute left-4 top-4">{{ niche.name[locale] }}</span>
      <Icon
        :name="niche?.icon ?? 'i-heroicons-document-text'"
        class="h-12 w-12 text-primary-500 opacity-90 transition-transform duration-300 motion-safe:group-hover:scale-110"
        aria-hidden="true"
      />
    </div>
    <div class="flex flex-1 flex-col p-6">
      <h3
        class="font-display text-lg font-semibold text-ink-950 transition-colors group-hover:text-primary-400"
      >
        {{ article.title }}
      </h3>
      <p class="mt-2 text-sm text-ink-700">{{ article.description }}</p>
    </div>
  </NuxtLink>
</template>
