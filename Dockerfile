# syntax=docker/dockerfile:1

FROM node:26.14.0-slim AS deps
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci

FROM node:26.14.0-slim AS build
WORKDIR /app
# Build-time values baked into the bundle. Everything except NUXT_ENABLED_LOCALES can also be
# overridden at runtime (container environment) by the same NUXT_PUBLIC_* name.
ARG NUXT_PUBLIC_API_BASE
ARG NUXT_PUBLIC_ADSENSE_ID
ARG NUXT_PUBLIC_ADSENSE_SLOTS_HOME_BOTTOM
ARG NUXT_PUBLIC_ADSENSE_SLOTS_NICHE_BOTTOM
ARG NUXT_PUBLIC_ADSENSE_SLOTS_TOOL_BOTTOM
ARG NUXT_PUBLIC_ADSENSE_SLOTS_BLOG_BOTTOM
ARG NUXT_PUBLIC_GA_ID
ARG NUXT_PUBLIC_GA_CONSENT_REST
ARG NUXT_ENABLED_LOCALES=pt-br
ENV NUXT_PUBLIC_API_BASE=${NUXT_PUBLIC_API_BASE} \
    NUXT_PUBLIC_ADSENSE_ID=${NUXT_PUBLIC_ADSENSE_ID} \
    NUXT_PUBLIC_ADSENSE_SLOTS_HOME_BOTTOM=${NUXT_PUBLIC_ADSENSE_SLOTS_HOME_BOTTOM} \
    NUXT_PUBLIC_ADSENSE_SLOTS_NICHE_BOTTOM=${NUXT_PUBLIC_ADSENSE_SLOTS_NICHE_BOTTOM} \
    NUXT_PUBLIC_ADSENSE_SLOTS_TOOL_BOTTOM=${NUXT_PUBLIC_ADSENSE_SLOTS_TOOL_BOTTOM} \
    NUXT_PUBLIC_ADSENSE_SLOTS_BLOG_BOTTOM=${NUXT_PUBLIC_ADSENSE_SLOTS_BLOG_BOTTOM} \
    NUXT_PUBLIC_GA_ID=${NUXT_PUBLIC_GA_ID} \
    NUXT_PUBLIC_GA_CONSENT_REST=${NUXT_PUBLIC_GA_CONSENT_REST} \
    NUXT_ENABLED_LOCALES=${NUXT_ENABLED_LOCALES}
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:26.14.0-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000
# Pick up Debian security fixes newer than the base image, and drop npm/corepack: the
# runtime only needs node, and their bundled dependencies (tar, ...) are attack surface.
# APT_REFRESH (the build day, set by CI) busts the layer cache once a day: without it the GHA
# cache keeps an old upgrade layer and fixes published since then never reach the image.
ARG APT_REFRESH
RUN echo "apt refresh: ${APT_REFRESH:-none}" && apt-get update && apt-get upgrade -y --no-install-recommends \
  && rm -rf /var/lib/apt/lists/* \
  && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
     /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
  && groupadd --system nuxt && useradd --system --gid nuxt --home-dir /app nuxt
# Build output stays root-owned: the app user can run it but not rewrite it. Nuxt Content
# writes its runtime database to /tmp (see nuxt.config.ts).
COPY --from=build /app/.output ./.output
USER nuxt
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]