<script setup lang="ts">
defineProps<{ sources: { title: string; url: string }[] }>()
</script>

<template>
  <section v-if="sources.length" data-sources class="mt-12">
    <h2 class="font-display text-xl font-semibold text-ink-950">{{ $t('article.sources') }}</h2>
    <ul class="mt-3 list-disc space-y-1 pl-6 text-sm text-ink-700">
      <li v-for="source in sources" :key="source.url">
        <a
          :href="source.url"
          rel="noopener noreferrer"
          class="text-primary-700 hover:underline dark:text-primary-300"
        >
          {{ source.title }}
        </a>
      </li>
    </ul>
  </section>
</template>
