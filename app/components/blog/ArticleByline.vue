<script setup lang="ts">
defineProps<{
  authorName: string
  authorPath: string
  // Optional: tool guides only carry the date of their last review (updatedAt).
  publishedAt?: string
  updatedAt?: string
}>()

const { formatDate } = useContentCollections()
</script>

<template>
  <p class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-700">
    <span>
      {{ $t('article.by') }}
      <NuxtLink
        data-article-author
        :to="authorPath"
        rel="author"
        class="link font-medium"
      >{{ authorName }}</NuxtLink>
    </span>
    <span v-if="publishedAt">
      {{ $t('article.publishedAt') }}
      <time :datetime="publishedAt">{{ formatDate(publishedAt) }}</time>
    </span>
    <span v-if="updatedAt && updatedAt !== publishedAt">
      {{ $t('article.updatedAt') }}
      <time :datetime="updatedAt">{{ formatDate(updatedAt) }}</time>
    </span>
  </p>
</template>
