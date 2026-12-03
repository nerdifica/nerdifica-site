<script setup lang="ts">
// Author photo inside the brand hexagon (same orange outline + glow as the
// home hero). `src` is the image base path without size/extension, e.g.
// "/autor/marcus-stinghel"; files <base>-{160,320,640}.webp and <base>-640.jpg
// must exist in public/.
const props = withDefaults(defineProps<{
  src: string
  alt: string
  /** Rendered width in px (the hexagon is flat-topped, height = 0.866 × width). */
  size?: number
  eager?: boolean
}>(), { size: 176, eager: false })

const height = computed(() => Math.round(props.size * 0.866))
const srcset = computed(() =>
  [160, 320, 640].map(w => `${props.src}-${w}.webp ${w}w`).join(', '),
)
</script>

<template>
  <div
    class="author-hex relative shrink-0"
    :style="{ width: `${size}px`, height: `${height}px` }"
  >
    <picture>
      <source type="image/webp" :srcset="srcset" :sizes="`${size}px`">
      <img
        :src="`${src}-640.jpg`"
        :alt="alt"
        :width="size"
        :height="size"
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="eager ? 'high' : undefined"
        decoding="async"
        class="author-hex__photo absolute inset-0 h-full w-full object-cover"
      >
    </picture>
    <svg
      viewBox="0 0 100 86.6"
      preserveAspectRatio="none"
      class="hero-hex pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      aria-hidden="true"
      focusable="false"
    >
      <polygon
        points="25,1.5 75,1.5 98.5,43.3 75,85.1 25,85.1 1.5,43.3"
        fill="none"
        stroke="#f87a02"
        stroke-width="2"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>
  </div>
</template>

<style scoped>
.author-hex__photo {
  clip-path: polygon(25% 1.7%, 75% 1.7%, 98.5% 50%, 75% 98.3%, 25% 98.3%, 1.5% 50%);
  object-position: 50% 30%;
  background: #1d1f24;
}
</style>
