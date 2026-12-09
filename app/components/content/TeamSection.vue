<script setup lang="ts">
// Team cards for the about page, used in markdown as `::team-section` (MDC). The people come from
// the authors collection (content/<locale>/autor/*.md), so a new author file shows up here on its
// own. The mascot (Cruel, the cat in the logo) is a fixed card: it is never an author (no author
// page, no Person JSON-LD), and its bio makes the joke clear, so it can't be mistaken for someone
// who writes or reviews content.
const { locale, t } = useI18n()
const { authorsCollection } = useContentCollections()

const { data: authors } = await useAsyncData(`team-${locale.value}`, () =>
  queryCollection(authorsCollection.value).order('name', 'ASC').all()
)
</script>

<template>
  <div class="not-prose my-8 grid gap-5" data-team-section>
    <NuxtLink
      v-for="author in authors ?? []"
      :key="author.path"
      :to="author.path"
      data-team-member
      class="card card-link flex items-center gap-5 p-5"
    >
      <AuthorAvatar v-if="author.image" :src="author.image" :alt="author.name" :size="96" />
      <div>
        <p class="font-display text-lg font-bold text-ink-950">{{ author.name }}</p>
        <p v-if="author.role" class="mt-1"><span class="pill">{{ author.role }}</span></p>
        <p class="mt-2 text-sm text-ink-700">{{ author.description }}</p>
        <span class="link mt-2 inline-block text-sm font-semibold">{{ t('article.viewProfile') }}</span>
      </div>
    </NuxtLink>

    <div data-team-mascot class="card flex items-center gap-5 p-5">
      <AuthorAvatar src="/autor/cruel" :alt="t('team.mascot.alt')" :size="96" />
      <div>
        <p class="font-display text-lg font-bold text-ink-950">{{ t('team.mascot.name') }}</p>
        <!-- "CatEO": the smaller "at" hints at the pun (cat + CEO). -->
        <!-- Wrapped in a plain span: .pill is inline-flex + items-center, which would lift the smaller
             "at" to the middle instead of keeping it on the baseline. -->
        <p class="mt-1"><span class="pill"><span>C<span class="text-[0.85em]">at</span>EO {{ t('team.mascot.roleSuffix') }}</span></span></p>
        <p class="mt-2 text-sm text-ink-700">{{ t('team.mascot.bio') }}</p>
      </div>
    </div>
  </div>
</template>
