<script setup lang="ts">
const props = defineProps<{
  adSlot: string
}>()

const config = useRuntimeConfig()

// Nothing is rendered (not even a placeholder) unless both the publisher ID and the
// numeric AdSense unit ID for this named slot are configured.
const slotId = computed(() => {
  // 'home-bottom' -> config key 'homeBottom' (runtime env NUXT_PUBLIC_ADSENSE_SLOTS_HOME_BOTTOM)
  const key = props.adSlot.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())
  const slots = config.public.adsenseSlots as Record<string, string>
  return /^\d+$/.test(slots[key] ?? '') ? slots[key] : ''
})
const hasAdsense = computed(() => Boolean(config.public.adsenseId) && Boolean(slotId.value))
</script>

<template>
  <div
    v-if="hasAdsense"
    :data-slot="adSlot"
    class="overflow-hidden rounded-card border border-border bg-surface p-3"
  >
    <ins
      class="adsbygoogle block"
      :data-ad-client="config.public.adsenseId"
      :data-ad-slot="slotId"
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  </div>
</template>
