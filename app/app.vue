<script setup lang="ts">
const config = useRuntimeConfig()

if (config.public.adsenseId) {
  useHead({
    script: [
      {
        src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${config.public.adsenseId}`,
        async: true,
        crossorigin: 'anonymous',
        // Loaded at the end of <body>: always after the Consent Mode defaults, which live in <head>.
        // (tagPriority did not reorder the async <script src> relative to the inline script.)
        tagPosition: 'bodyClose',
      },
    ],
  })
}

// GA4 + Consent Mode v2 (F0.12). Off (no script, no cookie) unless NUXT_PUBLIC_GA_ID is set.
// One inline script sets the consent defaults and only then injects gtag.js (a separate async
// <script src> would be hoisted above the inline one by unhead).
const { gaId, gaConsentRest } = config.public
if (isValidGaId(gaId)) {
  useHead({
    script: [
      {
        key: 'ga-consent',
        // Consent defaults must be the first script in <head>, before any Google tag (AdSense).
        tagPriority: 'critical',
        innerHTML: buildConsentScript(gaId, gaConsentRest === 'granted' ? 'granted' : 'denied'),
      },
    ],
  })
}

useSeoMeta({
  ogImage: 'https://nerdifica.com/brand/og-default.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
})
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <NuxtRouteAnnouncer />
    <NuxtLoadingIndicator color="#f87a02" />
    <AppHeader />
    <div class="flex-1">
      <NuxtPage />
    </div>
    <AppFooter />
  </div>
</template>
