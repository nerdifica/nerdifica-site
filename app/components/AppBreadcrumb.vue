<script setup lang="ts">
const props = defineProps<{
  /** Trail from the home to the current page; `to` is a site path (omit on the last item). */
  items: { name: string; to?: string }[]
}>()

const { t } = useI18n()

const site = 'https://nerdifica.com'

useSchemaOrg([
  defineBreadcrumb({
    itemListElement: props.items.map((item, index) => ({
      name: item.name,
      // The last crumb is the current page; Google accepts it without `item`, but keeping it makes
      // the list self-contained.
      item: item.to ? `${site}${item.to}` : undefined,
      position: index + 1,
    })),
  }),
])
</script>

<template>
  <nav :aria-label="t('breadcrumb.label')" class="mb-6 text-sm text-ink-700">
    <ol class="flex flex-wrap items-center gap-x-2 gap-y-1">
      <li v-for="(item, index) in items" :key="index" class="flex items-center gap-2">
        <NuxtLink
          v-if="item.to"
          :to="item.to"
          class="hover:text-primary-600 dark:hover:text-primary-400"
        >
          {{ item.name }}
        </NuxtLink>
        <span v-else aria-current="page" class="text-ink-950">{{ item.name }}</span>
        <span v-if="index < items.length - 1" aria-hidden="true">/</span>
      </li>
    </ol>
  </nav>
</template>
