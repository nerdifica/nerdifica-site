<script setup lang="ts">
const { locale, t } = useI18n()
const appConfig = useAppConfig()
const { getAllNiches } = useNiches()

const niches = getAllNiches()
const institutionalPages = [
  { slug: 'sobre', label: 'footer.about' },
  { slug: 'contato', label: 'footer.contact' },
  { slug: 'privacidade', label: 'footer.privacy' },
  { slug: 'termos', label: 'footer.terms' },
]
const year = new Date().getFullYear()
</script>

<template>
  <footer class="mt-16 border-t border-border bg-bg">
    <div
      aria-hidden="true"
      class="h-px bg-gradient-to-r from-transparent via-primary-500/60 to-transparent"
    />
    <div class="mx-auto max-w-6xl px-6 py-12">
      <div class="flex flex-col gap-10 md:flex-row md:justify-between">
        <div>
          <AppLogo size="footer" />
          <p class="mt-4 max-w-md text-sm text-ink-700">
            {{ appConfig.site.tagline[locale] }}
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 class="font-display text-sm font-semibold text-ink-950">
            {{ t('footer.explore') }}
          </h2>
          <ul class="mt-3 space-y-2 text-sm text-ink-700">
            <li>
              <NuxtLink :to="`/${locale}`" class="transition-colors hover:text-primary-400">
                {{ t('nav.home') }}
              </NuxtLink>
            </li>
            <li v-for="niche in niches" :key="niche.id">
              <NuxtLink
                :to="`/${locale}/${niche.slug[locale]}`"
                class="transition-colors hover:text-primary-400"
              >
                {{ niche.name[locale] }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <nav aria-label="Institutional">
          <h2 class="font-display text-sm font-semibold text-ink-950">
            {{ t('footer.institutional') }}
          </h2>
          <ul class="mt-3 space-y-2 text-sm text-ink-700">
            <li v-for="page in institutionalPages" :key="page.slug">
              <NuxtLink
                :to="`/${locale}/${page.slug}`"
                class="transition-colors hover:text-primary-400"
              >
                {{ t(page.label) }}
              </NuxtLink>
            </li>
          </ul>
        </nav>
      </div>

      <p class="mt-10 border-t border-border pt-6 text-xs text-ink-700">
        &copy; {{ year }} {{ appConfig.site.name }} &mdash; {{ appConfig.site.domain }}
      </p>
    </div>
  </footer>
</template>
