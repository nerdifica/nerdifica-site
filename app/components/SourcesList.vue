<script setup lang="ts">
defineProps<{ sources: { title: string; url: string }[] }>()
</script>

<template>
  <section v-if="sources.length" data-sources class="mt-12">
    <h2 class="section-title text-xl">{{ $t('article.sources') }}</h2>
    <ul class="mt-4 list-disc space-y-1 pl-6 text-sm text-ink-700 marker:text-primary-500">
      <li v-for="source in sources" :key="source.url">
        <a
          :href="source.url"
          rel="noopener noreferrer"
          class="link"
        >
          {{ source.title }}
        </a>
      </li>
    </ul>
  </section>
</template>
