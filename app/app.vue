<script setup lang="ts">
const config = useRuntimeConfig()

if (config.public.adsensePublisherId) {
  useHead({
    script: [
      {
        src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${config.public.adsensePublisherId}`,
        async: true,
        crossorigin: 'anonymous',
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
        innerHTML: buildConsentScript(gaId, gaConsentRest === 'granted' ? 'granted' : 'denied'),
      },
    ],
  })
}

useSeoMeta({
  ogImage: 'https://nerdifica.com/brand/logo-full.png',
})
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <NuxtRouteAnnouncer />
    <AppHeader />
    <div class="flex-1">
      <NuxtPage />
    </div>
    <AppFooter />
  </div>
</template>
