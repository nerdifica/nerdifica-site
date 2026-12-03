<script setup lang="ts">
defineProps<{
  to: string
  name: string
  description: string
  /** Category pill (the niche name). */
  category: string
  icon: string
}>()
</script>

<template>
  <NuxtLink :to="to" class="group card card-link flex flex-col p-6">
    <div class="flex items-start justify-between gap-4">
      <span class="pill">{{ category }}</span>
      <Icon :name="icon" class="h-6 w-6 shrink-0 text-primary-500" aria-hidden="true" />
    </div>
    <h3
      class="mt-4 font-display text-lg font-semibold text-ink-950 transition-colors group-hover:text-primary-400"
    >
      {{ name }}
    </h3>
    <p class="mt-2 text-sm text-ink-700">{{ description }}</p>
  </NuxtLink>
</template>
