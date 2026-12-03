<script setup lang="ts">
// Section heading with the orange 4px bar; optional "see all" link on the right (only when there
// is a real destination).
withDefaults(
  defineProps<{
    as?: 'h2' | 'h3'
    linkTo?: string
    linkLabel?: string
  }>(),
  { as: 'h2', linkTo: undefined, linkLabel: undefined }
)
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
    <component :is="as" class="section-title">
      <slot />
    </component>
    <NuxtLink
      v-if="linkTo && linkLabel"
      :to="linkTo"
      class="link inline-flex items-center gap-1.5 text-sm font-semibold"
    >
      {{ linkLabel }}
      <Icon name="i-heroicons-arrow-right" class="h-4 w-4" aria-hidden="true" />
    </NuxtLink>
  </div>
</template>
