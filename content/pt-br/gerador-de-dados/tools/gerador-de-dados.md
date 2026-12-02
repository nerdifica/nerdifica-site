---
title: Guia do gerador de dados para testes
description: O que o gerador de dados faz, como usar na massa de testes, como o dígito verificador do CPF é calculado e quais são os limites e cuidados de uso.
draft_review: true # REVISAR: rascunho escrito por agente (F0.6); revisar texto, exemplo e enquadramento de uso responsável
faq:
  - question: Para que serve um gerador de dados em testes de software?
    answer: Para montar massa de testes sem expor dados de pessoas reais. Você preenche formulários, importa planilhas e exercita validações com registros sintéticos, o que também ajuda a respeitar a LGPD em ambientes de desenvolvimento e homologação.
  - question: Posso usar os dados gerados em um cadastro real?
    answer: Não. Os registros são fictícios e existem para testar sistemas. Usá-los em cadastros, contratos ou serviços reais, ou para se passar por outra pessoa, pode configurar crime (Código Penal, arts. 171 e 307) e viola os termos de qualquer serviço sério.
  - question: Por que há um limite de 10 registros por geração?
    answer: A ferramenta foi pensada para casos de teste pontuais, não para produzir listas em massa. Para volumes grandes de dados sintéticos, o ideal é gerar a massa dentro do seu próprio pipeline de testes, com bibliotecas de código aberto.
  - question: Os telefones gerados existem?
    answer: São números no formato brasileiro de celular, com DDD de uma lista de códigos existentes e nove dígitos aleatórios. Podem coincidir com linhas reais por acaso; por isso não devem ser usados para ligar nem para enviar mensagens.
  - question: Os dados ficam salvos ou são enviados para algum servidor?
    answer: A geração acontece no seu navegador. Os registros não são enviados para o servidor do Nerdifica e desaparecem ao fechar ou recarregar a página.
---

## O que é o gerador de dados

O gerador de dados do Nerdifica cria registros sintéticos com três campos: CPF, telefone e nome. Ele foi pensado para quem desenvolve ou testa software e precisa de exemplos para preencher formulários, popular um ambiente de homologação ou verificar se uma validação funciona.

É uma ferramenta de apoio a QA. Os dados são aleatórios, não vêm de nenhuma base real e não têm relação com pessoas existentes. Qualquer semelhança com registros reais é acaso.

## Como usar

1. Marque os **campos** que o seu teste exige: CPF, telefone, nome. Pelo menos um precisa ficar marcado.
2. Defina a **quantidade** de registros, de 1 a 10.
3. Clique em **Gerar**. A tabela de resultado é preenchida na hora.
4. Use **Copiar tudo** para levar os registros à área de transferência, em colunas separadas por tabulação. Dá para colar direto em uma planilha.

Gere novamente quantas vezes quiser; cada clique sorteia registros novos.

## Como cada campo é produzido

**Nome.** Um nome e um sobrenome sorteados de listas comuns no Brasil, como "Ana Silva". Servem para testar campos de texto, acentuação e comprimento.

**Telefone.** O formato é (DDD) 9XXXX-XXXX. O DDD é escolhido de uma lista de códigos existentes e o nono dígito é sempre 9, como nos celulares, e os oito dígitos restantes são aleatórios.

**CPF.** O CPF tem 11 dígitos: nove de base e dois verificadores. O gerador sorteia os nove primeiros e calcula os dois últimos com o algoritmo oficial, descartando sequências de dígitos todos iguais, como 111.111.111-11, que o próprio padrão rejeita. Assim, o valor tem a estrutura correta e permite exercitar a validação do seu sistema.

## O algoritmo do dígito verificador

Para o primeiro dígito, multiplique cada um dos nove dígitos por pesos de 10 a 2, some tudo, multiplique a soma por 10 e tome o resto da divisão por 11. Se o resto for 10, o dígito é 0. O segundo dígito segue a mesma regra, agora sobre os dez dígitos já conhecidos e com pesos de 11 a 2.

### Exemplo calculado

Com a base 123456789:

- Soma para o primeiro dígito: 1×10 + 2×9 + 3×8 + 4×7 + 5×6 + 6×5 + 7×4 + 8×3 + 9×2 = 210. Multiplicando por 10, 2.100; o resto da divisão por 11 é 10, então o primeiro dígito é **0**.
- Soma para o segundo dígito, sobre 1234567890 com pesos de 11 a 2: 11 + 20 + 27 + 32 + 35 + 36 + 35 + 32 + 27 + 0 = 255. Multiplicando por 10, 2.550; o resto da divisão por 11 é 9, então o segundo dígito é **9**.
- Resultado: 123.456.789-09, um exemplo muito usado em documentação por ser obviamente fictício.

Para testar o seu validador, altere um dígito do resultado: ele deve ser rejeitado. É esse o uso pretendido: conferir que o seu sistema aceita a estrutura correta e recusa a incorreta.

## Casos de teste que a ferramenta ajuda a cobrir

- Máscara e formatação de CPF e telefone em formulários.
- Comprimento e acentuação de nomes.
- Importação de planilhas com várias linhas.
- Rejeição de CPFs com dígito verificador incorreto, alterando manualmente um dígito.

## Limitações e uso responsável

- Máximo de 10 registros por geração e apenas três campos. Não há e-mail, endereço, data de nascimento nem outros documentos, e não pretendemos oferecer registros de "pessoa completa".
- Ter dígitos verificadores corretos não significa que o CPF pertença a alguém: um número aleatório pode coincidir com o de uma pessoa real. Por isso os registros não podem ser usados em cadastros, documentos, serviços reais ou para se passar por outra pessoa, o que pode configurar crime (Código Penal, arts. 171 e 307).
- A ferramenta não valida dados de terceiros: ela só gera.

## Para ir além

Leia o artigo [Como gerar dados fictícios para testar seus sistemas](/pt-br/gerador-de-dados/blog/como-gerar-dados-ficticios-para-testes), veja a [lista de artigos do nicho](/pt-br/gerador-de-dados/blog) e as demais ferramentas do [nicho Gerador de Dados](/pt-br/gerador-de-dados).
