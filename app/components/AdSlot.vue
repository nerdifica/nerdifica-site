<script setup lang="ts">
const props = defineProps<{
  adSlot: string
}>()

const config = useRuntimeConfig()

// Nothing is rendered (not even a placeholder) unless both the publisher ID and the
// numeric AdSense unit ID for this named slot are configured.
const slotId = computed(() => {
  const slots = config.public.adsenseSlots as Record<string, string>
  return /^\d+$/.test(slots[props.adSlot] ?? '') ? slots[props.adSlot] : ''
})
const hasAdsense = computed(() => Boolean(config.public.adsensePublisherId) && Boolean(slotId.value))
</script>

<template>
  <div v-if="hasAdsense" :data-slot="adSlot">
    <ins
      class="adsbygoogle block"
      :data-ad-client="config.public.adsensePublisherId"
      :data-ad-slot="slotId"
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  </div>
</template>
