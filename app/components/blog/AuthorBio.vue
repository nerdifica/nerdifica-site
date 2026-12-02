<script setup lang="ts">
defineProps<{
  name: string
  bio: string
  role?: string
  path: string
}>()
</script>

<template>
  <aside class="mt-12 rounded-card border border-border bg-surface p-6">
    <h2 class="font-display text-lg font-semibold text-ink-950">{{ $t('article.aboutAuthor') }}</h2>
    <p class="mt-2 font-medium text-ink-950">
      {{ name }}<span v-if="role" class="font-normal text-ink-700"> &middot; {{ role }}</span>
    </p>
    <p class="mt-1 text-sm text-ink-700">{{ bio }}</p>
    <NuxtLink
      :to="path"
      class="mt-3 inline-block text-sm text-primary-700 hover:underline dark:text-primary-300"
    >
      {{ $t('article.viewProfile') }}
    </NuxtLink>
  </aside>
</template>
