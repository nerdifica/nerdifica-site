# nerdifica-site

Frontend do [nerdifica.com](https://nerdifica.com) — site de ferramentas online multi-nicho, com blog, em PT-BR/ES/EN. Nuxt 4 + Tailwind CSS v4 + Nuxt Content.

Backend (FastAPI) fica em `../nerdifica-api`.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Build de produção

```bash
npm run build
npm run preview
```

## Checagem de tipos

```bash
npx nuxi typecheck
```

## Variáveis de ambiente (AdSense, GA4, idiomas)

Todas vazias por padrão (recurso desligado). As `NUXT_PUBLIC_*` valem no build (Dockerfile/CI, via variáveis do repositório) **e** em runtime (ambiente do contêiner, sem rebuild), com o mesmo nome.

| Variável | Efeito |
|---|---|
| `NUXT_PUBLIC_ADSENSE_ID` | ID do publisher (`ca-pub-...`): carrega o `adsbygoogle.js` e serve `/ads.txt` |
| `NUXT_PUBLIC_ADSENSE_SLOTS_HOME_BOTTOM`, `_NICHE_BOTTOM`, `_TOOL_BOTTOM`, `_BLOG_BOTTOM` | ID numérico do bloco de anúncio; sem ele o slot não renderiza nada |
| `NUXT_PUBLIC_GA_ID` | ID do GA4 (`G-...`): liga GA4 + Consent Mode v2 |
| `NUXT_PUBLIC_GA_CONSENT_REST` | `denied` (padrão) ou `granted`: consentimento padrão fora do EEE/UK/CH |
| `NUXT_ENABLED_LOCALES` | só build; padrão `pt-br` (ex.: `pt-br,es`) |

Teste de aceite da Fase 0 (use os mesmos valores com que o servidor subiu):
`node scripts/adsense-phase0-check.mjs http://localhost:3000 [--allow-placeholders]`.
