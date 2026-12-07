<script setup lang="ts">
defineProps<{
  error: NuxtError
}>()

const { locale, t } = useI18n()

// Error pages (404 and friends) must not look indexable; the header and the canonical/hreflang
// links are handled in server/plugins/error-noindex.ts.
useSeoMeta({ robots: 'noindex, follow' })
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />
    <main
      class="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-6 py-16 text-center"
    >
      <h1 class="font-display text-3xl font-extrabold tracking-tight text-ink-950 md:text-4xl">
        {{ t('error.title') }}
      </h1>
      <p class="mt-3 text-ink-700">{{ t('error.description') }}</p>
      <NuxtLink
        :to="`/${locale}`"
        class="btn btn-primary mt-8"
      >
        {{ t('error.backHome') }}
      </NuxtLink>
    </main>
    <AppFooter />
  </div>
</template>