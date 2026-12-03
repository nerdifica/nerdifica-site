<script setup lang="ts">
defineProps<{
  name: string
  bio: string
  role?: string
  path: string
  image?: string
}>()
</script>

<template>
  <aside class="card mt-12 border-l-4 border-l-primary-500 p-6">
    <div class="flex items-start gap-5">
      <AuthorAvatar v-if="image" :src="image" :alt="name" :size="88" class="mt-1" />
      <div>
        <h2 class="font-display text-lg font-bold text-ink-950">{{ $t('article.aboutAuthor') }}</h2>
        <p class="mt-2 font-medium text-ink-950">
          {{ name }}<span v-if="role" class="font-normal text-ink-700"> &middot; {{ role }}</span>
        </p>
        <p class="mt-1 text-sm text-ink-700">{{ bio }}</p>
        <NuxtLink
          :to="path"
          class="link mt-3 inline-block text-sm font-semibold"
        >
          {{ $t('article.viewProfile') }}
        </NuxtLink>
      </div>
    </div>
  </aside>
</template>
