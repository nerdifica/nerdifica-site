---
title: 'CNPJ alfanumérico: o que muda nos sistemas e como validar'
description: O que é o CNPJ com letras, como funciona o dígito verificador novo, uma função de validação em TypeScript e a lista do que revisar em banco de dados, formulários, APIs e planilhas.
niche: tech
keywords:
  - CNPJ alfanumérico
  - dígito verificador CNPJ alfanumérico
  - validar CNPJ com letras
  - regex CNPJ alfanumérico
faq:
  - question: Os CNPJs que já existem vão mudar?
    answer: Não. Os números atuais continuam como estão. O formato alfanumérico vale para inscrições novas, e a Receita Federal avisa que, durante a implantação, um número novo ainda pode sair só com algarismos.
  - question: Os dois dígitos verificadores também podem ter letras?
    answer: Não. As 12 primeiras posições, raiz e ordem, aceitam algarismos e letras de A a Z. As duas últimas são sempre algarismos.
  - question: Por que um campo numérico no banco de dados deixa de servir?
    answer: Porque uma letra não cabe em coluna numérica, e o tipo numérico já descartava zeros à esquerda. O CNPJ é um identificador, não uma quantidade, e deve ser guardado como texto de 14 caracteres.
  - question: A expressão regular basta para validar?
    answer: Ela confere só a forma, isto é, 12 caracteres entre 0-9 e A-Z seguidos de dois algarismos. Não sabe se os dígitos verificadores fecham, e por isso deve vir antes do cálculo, nunca no lugar dele.
publishedAt: '2026-12-14'
updatedAt: '2026-12-14'
author: nerdifica
sources:
  - title: Receita Federal — CNPJ alfanumérico, Perguntas e Respostas
    url: https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf
  - title: Receita Federal — Programa CNPJ alfanumérico (cronograma e simulador)
    url: https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/programas-e-atividades/cnpj-alfanumerico
  - title: Receita Federal — Receita Federal gera o primeiro CNPJ em formato alfanumérico
    url: https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/julho/receita-federal-gera-o-primeiro-cnpj-em-formato-alfanumerico
  - title: Serpro — CNPJ alfanumérico: o que muda
    url: https://www.serpro.gov.br/menu/noticias/noticias-2026/cnpj-alfanumerico-o-que-muda
---

Durante décadas, o CNPJ foi um número de 14 algarismos, e muito software foi escrito com essa certeza: colunas numéricas, máscaras de teclado só com dígitos, expressões regulares com `\d{14}`. A Receita Federal está mudando isso. Este artigo explica o que mudou, como o dígito verificador funciona com letras e o que revisar no seu sistema, com uma função de validação curta que você pode adaptar.

## O que mudou e desde quando

A Receita Federal implantou o CNPJ alfanumérico de forma progressiva. Em 31 de julho de 2026, o órgão anunciou a geração do primeiro número nesse formato. Duas consequências importam para quem mantém sistemas:

- **Os números atuais não mudam.** Nenhuma empresa já inscrita precisa trocar de CNPJ.
- **Os dois formatos convivem.** Mesmo na fase nova, uma inscrição pode sair só com algarismos. Seu sistema precisa aceitar os dois, sempre.

Os detalhes e o cronograma ficam na página do programa e no documento de perguntas e respostas da Receita, citados nas fontes. Para os documentos fiscais, confira a nota técnica do seu documento fiscal: este texto não trata das regras da NF-e.

## A estrutura de 14 posições

O CNPJ continua com 14 posições, em três partes:

| Posições | Parte | Conteúdo aceito |
|---|---|---|
| 1 a 8 | Raiz | algarismos ou letras de A a Z |
| 9 a 12 | Ordem | algarismos ou letras de A a Z |
| 13 e 14 | Dígitos verificadores | sempre algarismos |

A máscara é `XX.XXX.XXX/XXXX-DD`. A ordem `0001` costuma indicar a matriz, mas isso é uma convenção de uso, não uma regra do formato: não construa lógica de negócio em cima do sufixo. Todas as 26 letras valem, inclusive I, O, U, Q e F.

## O dígito verificador, passo a passo

O cálculo é o mesmo de sempre, só que o valor de cada caractere agora vem do código ASCII menos 48. Assim, `'0'` a `'9'` valem de 0 a 9, e `'A'` a `'Z'` valem de 17 a 42. Para números só com algarismos, o resultado é idêntico ao do algoritmo antigo.

Os pesos vão de 2 a 9, da direita para a esquerda, e recomeçam em 2. O primeiro dígito usa os 12 caracteres da base; o segundo, os 12 mais o primeiro dígito. Em cada passo, calcula-se a soma dos valores multiplicados pelos pesos, o resto da divisão por 11, e o dígito é 0 se o resto for 0 ou 1, ou 11 menos o resto nos demais casos.

Exemplo com a base `12.ABC.345/01DE`, que a Receita usa nos seus materiais. Os valores são 1, 2, 17, 18, 19, 3, 4, 5, 0, 1, 20 e 21. Da direita para a esquerda, os pesos são 2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4 e 5. A soma dá 459. Como 459 dividido por 11 deixa resto 8, o primeiro dígito é 11 − 8 = 3. Para o segundo, a base passa a ter 13 caracteres, com 3 no fim. A soma dá 424, o resto da divisão por 11 é 6 e o segundo dígito é 11 − 6 = 5. O CNPJ completo é `12.ABC.345/01DE-35`. Você pode conferir cada linha no [validador de CNPJ](/pt-br/tech/tool/validador-cnpj), que mostra a tabela de valores e pesos.

## Uma função de validação em TypeScript

A função abaixo faz a conferência completa: normaliza, checa a forma e compara os dígitos. Ela foi escrita para este artigo e executada contra os exemplos da Receita antes da publicação.

```ts
const VALOR = (c: string) => c.charCodeAt(0) - 48

function digito(base: string): number {
  let soma = 0
  let peso = 2
  for (let i = base.length - 1; i >= 0; i--) {
    soma += VALOR(base[i]) * peso
    peso = peso === 9 ? 2 : peso + 1
  }
  const resto = soma % 11
  return resto < 2 ? 0 : 11 - resto
}

export function cnpjConfere(entrada: string): boolean {
  const cnpj = entrada.trim().toUpperCase().replace(/[.\-/\s]/g, '')
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(cnpj)) return false
  if (/^0{12}/.test(cnpj)) return false
  const base = cnpj.slice(0, 12)
  const d1 = digito(base)
  const d2 = digito(base + d1)
  return cnpj.slice(12) === `${d1}${d2}`
}
```

Duas escolhas merecem atenção. A função recusa uma base só de zeros, que não é uma inscrição. E ela guarda o CNPJ como texto do início ao fim: em nenhum momento o valor passa por um tipo numérico.

## O que revisar num sistema

Use esta lista como roteiro de revisão:

- **Coluna numérica no banco.** Perde letras e zeros à esquerda. Migre para texto de 14 caracteres.
- **`\d{14}` e variantes.** Troque por uma regra que aceite `[0-9A-Z]` nas 12 primeiras posições e algarismos nas duas últimas.
- **Máscara e teclado só de números.** Em formulários de celular, o teclado numérico não permite digitar letras. Libere o teclado completo.
- **`parseInt`, `Number` e conversões.** Qualquer conversão para número destrói o identificador. Trate o CNPJ como texto.
- **Ordenação e índices.** A ordem de texto passa a misturar algarismos e letras; confira se relatórios e chaves dependiam da ordem numérica.
- **Maiúsculas e minúsculas.** Normalize para maiúsculas antes de gravar e antes de comparar.
- **Normalização.** Remova pontuação e espaços antes de validar e de buscar no banco, para que `12.ABC.345/01DE-35` e `12abc34501de35` sejam o mesmo registro.
- **APIs e planilhas.** Confira contratos de integração, tamanhos de campo e arquivos importados: planilhas costumam converter textos parecidos com números.
- **Sufixo 0001.** Não use como sinônimo de matriz.

## A expressão regular e por que ela não basta

Para checar apenas a forma, a expressão `^[0-9A-Z]{12}[0-9]{2}$` serve. Ela garante o tamanho, o alfabeto e que as duas últimas posições são algarismos. Mas aceita qualquer par de dígitos, então `12ABC34501DE99` satisfaz a regex e é recusado pelo cálculo. Use a regex como filtro rápido e o cálculo como decisão.

## Casos para testar

Monte uma massa de testes com, no mínimo, estes casos:

- o exemplo `12.ABC.345/01DE-35`, aceito;
- o mesmo número em minúsculas e sem pontuação, aceito;
- um número antigo, só com algarismos, aceito;
- dígitos trocados (`53` no lugar de `35`), recusado;
- uma letra nas duas últimas posições, recusado;
- 13 e 15 caracteres, recusados;
- uma letra com acento, recusada;
- doze zeros na base, recusado.

Para gerar números com e sem letras, use o [gerador de dados](/pt-br/tech/tool/gerador-de-dados) em modo "Pessoa jurídica". Se você ainda monta sua massa de testes à mão, vale ler também o artigo sobre [dados fictícios em testes de software](/pt-br/tech/blog/como-gerar-dados-ficticios-para-testes).

## Em resumo

O CNPJ alfanumérico não muda o tamanho nem a ideia do dígito verificador. Muda o que cada posição pode guardar. A revisão se resume a tratar o CNPJ como texto, aceitar os dois formatos, normalizar a entrada e validar com o cálculo, não só com uma regex.
