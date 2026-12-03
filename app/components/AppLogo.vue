<script setup lang="ts">
// Cat mark + live "Nerdifica" wordmark, linking to the current locale's home.
// The image is decorative (alt="") because the text next to it already names the site.
const props = withDefaults(defineProps<{ size?: 'header' | 'footer' }>(), { size: 'header' })

const { locale } = useI18n()

// Source images are 774x736 (≈1.052:1); width/height match the rendered size to avoid CLS.
const dims = computed(() => (props.size === 'header' ? { w: 38, h: 36 } : { w: 29, h: 28 }))
</script>

<template>
  <NuxtLink :to="`/${locale}`" class="inline-flex items-center gap-2.5 rounded-control">
    <img
      src="/brand/nerdifica-cat-96.png"
      srcset="/brand/nerdifica-cat-96.png 1x, /brand/nerdifica-cat-192.png 2x"
      :width="dims.w"
      :height="dims.h"
      alt=""
      decoding="async"
      class="shrink-0"
      :style="{ width: `${dims.w}px`, height: `${dims.h}px` }"
    />
    <span
      class="font-display font-extrabold leading-none tracking-[-0.02em] text-ink-950"
      :class="size === 'header' ? 'text-2xl' : 'text-xl'"
      ><span>Nerd</span><span class="text-primary-500">ifica</span></span
    >
  </NuxtLink>
</template>
