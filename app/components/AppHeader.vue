<script setup lang="ts">
const { locale, t } = useI18n()
const { getAllNiches } = useNiches()
const route = useRoute()

const niches = getAllNiches()
const isMenuOpen = ref(false)
const menuButton = ref<HTMLButtonElement | null>(null)

const navItems = computed(() => [
  ...niches.map((niche) => ({
    key: niche.id,
    to: `/${locale.value}/${niche.slug[locale.value]}`,
    label: niche.name[locale.value],
  })),
  { key: 'sobre', to: `/${locale.value}/sobre`, label: t('footer.about') },
])

// A niche stays highlighted on its tool and article pages.
function isActive(to: string) {
  return route.path === to || route.path.startsWith(`${to}/`)
}

function closeMenu(returnFocus = false) {
  if (!isMenuOpen.value) return
  isMenuOpen.value = false
  if (returnFocus) menuButton.value?.focus()
}

watch(
  () => route.fullPath,
  () => {
    isMenuOpen.value = false
  }
)
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b border-border bg-bg"
    @keydown.esc="closeMenu(true)"
  >
    <div class="mx-auto flex h-16 max-w-6xl items-stretch justify-between gap-6 px-6">
      <div class="flex items-center">
        <AppLogo size="header" />
      </div>

      <nav :aria-label="t('nav.mainLabel')" class="hidden md:flex">
        <ul class="flex h-full items-stretch gap-8 font-medium">
          <li v-for="item in navItems" :key="item.key" class="flex">
            <NuxtLink
              :to="item.to"
              :aria-current="route.path === item.to ? 'page' : undefined"
              class="flex items-center border-b-2 pt-0.5 transition-colors"
              :class="
                isActive(item.to)
                  ? 'border-primary-500 text-ink-950'
                  : 'border-transparent text-ink-700 hover:text-ink-950'
              "
            >
              {{ item.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <div class="flex items-center md:hidden">
        <button
          ref="menuButton"
          type="button"
          class="flex h-10 w-10 items-center justify-center rounded-control text-ink-950 transition-colors hover:bg-elevated"
          :aria-expanded="isMenuOpen"
          :aria-label="t('nav.menuLabel')"
          aria-controls="mobile-nav"
          @click="isMenuOpen = !isMenuOpen"
        >
          <Icon
            :name="isMenuOpen ? 'i-heroicons-x-mark' : 'i-heroicons-bars-3'"
            class="h-6 w-6"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>

    <nav
      v-show="isMenuOpen"
      id="mobile-nav"
      :aria-label="t('nav.mainLabel')"
      class="border-t border-border px-6 py-3 md:hidden"
    >
      <ul class="flex flex-col gap-1 font-medium">
        <li v-for="item in navItems" :key="item.key">
          <NuxtLink
            :to="item.to"
            :aria-current="route.path === item.to ? 'page' : undefined"
            class="block rounded-control border-l-2 px-3 py-2.5 transition-colors"
            :class="
              isActive(item.to)
                ? 'border-primary-500 bg-surface text-ink-950'
                : 'border-transparent text-ink-700 hover:bg-surface hover:text-ink-950'
            "
          >
            {{ item.label }}
          </NuxtLink>
        </li>
      </ul>
    </nav>
  </header>
</template>
