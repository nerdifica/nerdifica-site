<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const { locale, t } = useI18n()
const { getAllNiches } = useNiches()

// Error pages (404 and friends) must not look indexable; the header and the canonical/hreflang
// links are handled in server/plugins/error-noindex.ts.
useSeoMeta({ robots: 'noindex, follow' })

// 404 gets the Cruel "oops" page; any other status gets a neutral message, never "not found".
const isNotFound = computed(() => props.error?.statusCode === 404)
const copy = computed(() => (isNotFound.value ? 'error.notFound' : 'error.generic'))

useSeoMeta({ title: () => t(`${copy.value}.title`) })

const niches = getAllNiches()
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />
    <main
      class="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-6 py-16 text-center"
    >
      <img
        v-if="isNotFound"
        src="/brand/cruel-oops-240.png"
        srcset="/brand/cruel-oops-240.png 1x, /brand/cruel-oops-480.png 2x"
        :alt="t('error.notFound.imageAlt')"
        width="200"
        height="218"
        decoding="async"
        fetchpriority="high"
        class="mb-6 h-auto w-40 md:w-[200px]"
      />
      <p class="pill">{{ t('error.code', { code: error?.statusCode ?? 500 }) }}</p>
      <h1 class="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink-950 md:text-4xl">
        {{ t(`${copy}.title`) }}
      </h1>
      <p class="mt-3 max-w-xl text-ink-700">{{ t(`${copy}.description`) }}</p>
      <NuxtLink
        :to="`/${locale}`"
        class="btn btn-primary mt-8"
      >
        {{ t('error.backHome') }}
      </NuxtLink>

      <nav
        v-if="isNotFound"
        :aria-label="t('error.notFound.explore')"
        class="mt-10"
      >
        <p class="text-sm text-ink-700">{{ t('error.notFound.explore') }}</p>
        <ul class="mt-3 flex flex-wrap justify-center gap-3">
          <li v-for="niche in niches" :key="niche.id">
            <NuxtLink
              :to="`/${locale}/${niche.slug[locale]}`"
              class="btn btn-secondary btn-sm"
            >
              {{ niche.name[locale] }}
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </main>
    <AppFooter />
  </div>
</template>
