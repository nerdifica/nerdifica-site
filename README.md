# nerdifica-site

Frontend do [nerdifica.com](https://nerdifica.com) — site de ferramentas online multi-nicho, com blog, em PT-BR/ES/EN. Nuxt 4 + Tailwind CSS v4 + Nuxt Content.

Backend (FastAPI) fica em [`nerdifica-api`](https://github.com/nerdifica/nerdifica-api); a infraestrutura
(nginx, TLS, deploy, auditoria de segurança) fica em [`nerdifica-infra`](https://github.com/nerdifica/nerdifica-infra).

## Como roda em produção

O site é um servidor Nuxt (Nitro, Node 24) dentro de um contêiner. Em produção:

- A imagem (`ghcr.io/nerdifica/nerdifica-site`, privada no GHCR) é construída pelo CI e publicada com a tag
  do SHA do commit. O servidor roda exatamente aquele SHA (não há uso de `latest` no servidor).
- O contêiner roda como usuário sem privilégios, com sistema de arquivos somente leitura (o banco SQLite do
  Nuxt Content fica em `/tmp`, num `tmpfs`), limite de memória e sem capabilities extras.
- Quem fala com a internet é o nginx (TLS, cabeçalhos de segurança, limites de requisição), que repassa para
  o site na porta 3000. Os cabeçalhos HTTP vêm do nginx; a CSP de scripts, com nonce, vem do próprio site.
- O healthcheck do contêiner consulta `/pt-br`. Se o novo contêiner não ficar saudável em até 120 s, o
  servidor volta sozinho para a versão anterior.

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
| `NUXT_CSP_MODE` | CSP de scripts: `report-only` (padrão), `enforce` ou `off`. **Só runtime** (não precisa de rebuild); em produção vem do `.env` da pilha no servidor; ver "CSP de scripts" |

Teste de aceite da Fase 0 (use os mesmos valores com que o servidor subiu):
`node scripts/adsense-phase0-check.mjs http://localhost:3000 [--allow-placeholders]`.

**Mínimo de conteúdo (gate A01):** o mesmo script exige palavras no `<main>` de cada página do sitemap:
**600** em toda ferramenta (check `F0.6`) e **900** em todo artigo pt-br (check `A01`). Os mínimos e as
exceções temporárias ficam num lugar só, `scripts/content-minimums.mjs` (`MIN_WORDS` e
`ARTICLE_WORD_EXCEPTIONS`, com testes em `scripts/content-minimums.test.mjs`). Artigo da lista de exceções
abaixo de 900 gera só aviso (`WARN`); artigo da lista que já chegou a 900, ou que saiu do sitemap, reprova
até ser tirado da lista, para que ela só diminua. Artigo novo nunca entra na lista.

**Texto repetido entre páginas (check `A01-DUP`, `scripts/content-overlap.mjs`):** compara todo par de
páginas do sitemap e reprova quando há
- contenção acima de **10%**: parte dos shingles de 8 palavras do texto de uma página (normalizado:
  minúsculas, sem pontuação) encontrada na outra. Não contam o texto de componentes (links e cards,
  `<nav>`, `<aside>` como a caixa do autor, avisos `[data-notice]`), os shingles presentes em metade ou
  mais das páginas, nem páginas com menos de 20 shingles próprios (hubs e listagens);
- bloco igual de **25+ palavras** (parágrafo, item de lista, célula, resposta de FAQ);
- a mesma **pergunta de FAQ** (`<details><summary>` ou JSON-LD `FAQPage`);
- `<title>`, `<h1>` ou meta description iguais.

Problemas que já estão no ar ficam em `OVERLAP_EXCEPTIONS` (mesmo arquivo das exceções de palavras e mesma
regra: par ainda repetido = aviso; par que não repete mais = erro até sair da lista; par novo = erro).
Os limites ficam em `OVERLAP`, com testes em `scripts/content-overlap.test.mjs`. Para o post e o guia da
mesma ferramenta não competirem: o post fica com conceito, exemplos e fontes; o guia, com o "como usar".

## CSP de scripts

O servidor gera um nonce por requisição (`server/plugins/csp.ts`, hook `render:html`), coloca
`nonce="..."` em todo `<script>` e nos `modulepreload`/`preload as=script` do HTML e envia um header só
com `script-src 'nonce-...' 'strict-dynamic' https: 'unsafe-inline' 'report-sample'` (os dois últimos
só valem para navegadores sem suporte a CSP3; os modernos usam nonce + `strict-dynamic`). O nginx
manda outro header `Content-Security-Policy` com o restante da política (`object-src`, `base-uri`,
etc.); os navegadores aplicam os dois ao mesmo tempo, então um header não sobrescreve o outro.
Violações chegam em `POST /_csp-report` e saem no stdout como uma linha JSON (sem IP nem user agent).

**Ler os relatórios** (no servidor, em `/opt/nerdifica`, com `sudo`; os relatórios saem no log do contêiner `site`, que o Docker guarda em 3 arquivos de 10 MB, então copie as contagens periodicamente):

```bash
sudo docker compose logs site --since 24h | grep csp-report
# agrupado por recurso bloqueado:
sudo docker compose logs site --since 24h --no-log-prefix | grep '"tag":"csp-report"'   | jq -r 'select(.blocked) | [.mode, .dir, .blocked] | @tsv' | sort | uniq -c | sort -rn
```

Linhas com `"dropped":N` indicam que o teto de linhas por janela (200 por 10 min) foi atingido.
`n` é o total de ocorrências desde a última linha daquela chave.

**Ruído esperado:** extensões de navegador (`chrome-extension:` etc. já são descartadas),
`inline`/`eval` vindos de extensões, antivírus que injetam script e bots. O que importa são
violações com `doc` do próprio site e `blocked` da própria origem ou do Google.

**Critério para `enforce`:** pelo menos 14 dias em `report-only` sem violações da própria origem/Google
(dias "limpos"); ao menos 7 desses dias com o AdSense servindo anúncios; Lighthouse limpo;
`node scripts/csp-check.mjs http://localhost:3000 --spawn-enforce` verde.

**Trocar o modo / rollback (sem rebuild):** em produção a variável vem do `.env` da pilha no servidor
(`/opt/nerdifica`, legível só por root), repassada pelo `docker-compose.yml` ao contêiner `site`. Edite (com `sudo`)
`NUXT_CSP_MODE` (`report-only`, `enforce` ou `off`) e rode `sudo docker compose up -d site` nessa pasta, que
recria só o site com o novo valor. Rollback = voltar para `report-only`. Em desenvolvimento, exporte a
variável antes de subir o servidor.

**Cuidados:**
- Nunca cacheie o HTML (nginx `proxy_cache`, CDN, `routeRules` com `swr`/`prerender`): o nonce é
  por resposta e uma página cacheada teria um nonce que não bate com o header.
- **Nunca use `v-html` ou HTML cru com dados de terceiros ou vindos da API.** O nonce é aplicado
  depois do render, a todo `<script>` do `<head>` e do corpo da primeira passada: um `<script>`
  que entrasse por esse caminho ganharia nonce e executaria apesar da CSP.
- Relatórios em `/_csp-report` não são autenticados e podem ser falsificados por qualquer um.
  Tratar o log como indicativo, nunca como prova. Um flood de relatórios falsos consome o teto de
  linhas por janela (o contador `dropped` sobe) e pode esconder violações reais.
- Em `enforce`, scripts inline novos adicionados por `useHead` durante navegação client-side (sem
  nonce) são bloqueados. Scripts carregados por um script já confiável (`strict-dynamic`) funcionam.
  Inclua scripts novos no SSR (`useHead` no setup) ou carregue-os por um script existente.

## Testes e QA

```bash
npm test                                   # testes unitários (Vitest)
npm run build && node .output/server/index.mjs   # servidor de produção local (porta 3000)
node scripts/smoke.mjs http://localhost:3000     # smoke: toda URL do sitemap (200, <title>, 1 <h1>, canonical, <main>, sem página de erro)
node scripts/smoke.mjs https://nerdifica.com     # o mesmo contra produção (só GETs)
SEO_AUDIT_BASE_URL=http://localhost:3000 node scripts/seo-audit.mjs
node scripts/adsense-phase0-check.mjs http://localhost:3000
node scripts/csp-check.mjs http://localhost:3000                   # CSP de scripts (modo = NUXT_CSP_MODE do servidor)
node scripts/csp-check.mjs http://localhost:3000 --spawn-enforce   # + sobe um servidor em enforce na porta 3101
```

**Regra para toda ferramenta nova:** o cálculo/lógica fica num módulo TypeScript puro (sem `ref`/`computed`,
sem Nuxt) ao lado do composable — ex.: `composables/compoundInterest.ts` usado por
`composables/useCompoundInterest.ts` — com um `*.test.ts` vizinho que codifica os casos de teste
numéricos do prompt da release (valores de entrada → resultado esperado, com o mesmo arredondamento
mostrado na UI), mais os casos de borda. O composable só liga o módulo puro à reatividade.

### CI e deploy (`.github/workflows/deploy.yml`)

- **Pull request para `master`:** `test` (typecheck, `npm test` e `npm audit --omit=dev --audit-level=critical`)
  → `seo-quality` (build, sobe o servidor, seo-audit, adsense-phase0-check, smoke, csp-check). `lighthouse`
  roda em paralelo e **não bloqueia** (relatórios no artefato `lighthouse-reports`). Nada é publicado nem
  implantado.
- **Push em `master` (merge = deploy):** o mesmo gate, depois:
  1. `build-and-push`: constrói a imagem, escaneia com o Trivy (CRITICAL ou HIGH com correção disponível reprova, como na auditoria semanal) e
     publica `ghcr.io/nerdifica/nerdifica-site` com as tags `latest` e `<sha>`;
  2. `deploy` (ambiente `production` do GitHub, só `master`): conecta por SSH como o usuário `deploy` e
     executa `site <sha>`. O servidor só aceita esse comando (comando forçado) e, se o contêiner novo não
     ficar saudável, volta sozinho para o SHA anterior;
  3. `smoke-production`: espera produção servir o build id da imagem publicada (lido no `build-and-push`;
     numa mudança só de docs o build em cache mantém o mesmo id, e isso não é falha) e roda o smoke contra https://nerdifica.com. Uma
     falha aqui deixa o workflow vermelho, mas não desfaz o deploy; nesse caso reverta o commit em `master`.
- As GitHub Actions estão fixadas por SHA de commit e o Dependabot (Actions, Docker e npm) as mantém
  atualizadas. O repositório tem secret scanning com push protection e proteção da branch master.
- O deploy usa o segredo `DEPLOY_SSH_KEY`, o segredo `DEPLOY_KNOWN_HOSTS` e a variável `DEPLOY_HOST`, no ambiente `production`.
