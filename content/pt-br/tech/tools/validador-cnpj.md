---
title: Como conferir um CNPJ com letras nesta página
description: Guia do validador de CNPJ do Nerdifica, com a digitação com ou sem pontuação, o significado de cada mensagem, a conta dos dígitos verificadores passo a passo e o que a conferência não prova.
sources:
  - title: Receita Federal — CNPJ alfanumérico, Perguntas e Respostas
    url: https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf
  - title: Receita Federal — Programa CNPJ alfanumérico
    url: https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/programas-e-atividades/cnpj-alfanumerico
faq:
  - question: A página aceita CNPJ digitado em minúsculas?
    answer: Aceita. O texto é convertido para maiúsculas antes da conta, e o resultado mostra o número já formatado. O que você digitou no campo não é reescrito.
  - question: Por que uma sequência só de zeros é recusada, se a conta fecharia?
    answer: Porque 00.000.000/0000-00 não é um número de inscrição. A página trata esse caso à parte e avisa antes de chegar aos dígitos verificadores.
  - question: A letra O e o número 0 são tratados do mesmo jeito?
    answer: Não. Todas as 26 letras são aceitas, e cada uma tem o seu valor na conta. Confundir O com 0, ou I com 1, muda a soma e costuma fazer os dígitos não fecharem.
  - question: O resultado depende de internet?
    answer: Não. A conferência acontece no navegador, enquanto você digita, e nada do que você escreve é enviado a um servidor.
updatedAt: '2026-12-14'
---

Esta página explica como usar o validador de CNPJ do Nerdifica, que confere números no formato antigo, só com algarismos, e no formato alfanumérico, em que as doze primeiras posições podem ter letras. Se você quer entender o que mudou e o que revisar no seu sistema, leia antes o artigo sobre o [CNPJ alfanumérico](/pt-br/tech/blog/cnpj-alfanumerico-o-que-muda-para-sistemas).

## Para que serve

O validador responde a uma pergunta estreita: o número digitado respeita a estrutura de um CNPJ e os dois dígitos verificadores batem com o cálculo feito sobre os doze primeiros caracteres? É útil para quem desenvolve e testa software e precisa conferir uma entrada, entender por que um formulário recusou um número ou comparar o resultado de uma função própria com uma referência.

A ferramenta já abre com o exemplo publicado pela Receita Federal, `12.ABC.345/01DE-35`, conferido. Apague o campo e digite o seu.

## Digitar com ou sem pontuação

O campo aceita o número como você tiver. Pontos, barra, traço e espaços são ignorados, então estas formas valem o mesmo:

- `12.ABC.345/01DE-35`
- `12abc34501de35`
- `12 ABC 345 01DE 35`

A conferência acontece a cada tecla, sem botão. Se o número estiver certo, o resultado mostra o CNPJ já com a máscara `XX.XXX.XXX/XXXX-DD`, o que ajuda a ler e a copiar. O campo em si não é alterado enquanto você digita.

## Entender cada mensagem

A página só mostra uma mensagem por vez, na ordem em que os problemas são encontrados:

1. **Campo vazio.** Aparece o convite para digitar um número, sem nenhum erro.
2. **Caractere não aceito.** Só entram algarismos e letras de A a Z, sem acento. A mensagem aponta o primeiro caractere fora desse conjunto, como "Á" ou "@".
3. **Tamanho.** O CNPJ tem 14 caracteres. A mensagem informa quantos foram encontrados, o que ajuda a achar um dígito faltando ou sobrando.
4. **Dígitos verificadores com letra.** As duas últimas posições são sempre numéricas. Uma letra ali é recusada antes de qualquer conta.
5. **Sequência de zeros.** Doze zeros na base não formam um número de inscrição.
6. **Dígitos que não fecham.** A mensagem mostra o par calculado e o par que o número traz. Se os dois estão trocados, por exemplo `35` contra `53`, a causa provável é digitação invertida.
7. **Tudo certo.** A mensagem informa se o formato é numérico ou alfanumérico, conforme haja ou não letras nas doze primeiras posições.

## Ver a conta passo a passo

Quando o número tem 14 caracteres e os dois últimos são algarismos, aparece a seção **Como a conta foi feita**. Ela mostra, para cada dígito verificador, uma tabela com o caractere, o valor e o peso, seguida da soma e do resto da divisão por 11.

O valor de um caractere é o seu código ASCII menos 48: os algarismos valem de 0 a 9, e as letras de `A` a `Z` valem de 17 a 42. Os pesos vão de 2 a 9, da direita para a esquerda, e recomeçam em 2 quando acabam. Se o resto da divisão por 11 for 0 ou 1, o dígito é 0; nos demais casos, o dígito é 11 menos o resto. O segundo dígito usa os doze caracteres mais o primeiro dígito. No exemplo da página, as somas são 459 e 424.

Abrir a tabela é a forma mais rápida de achar o erro quando a sua implementação dá um resultado diferente: compare linha por linha o valor e o peso de cada posição.

## O que "dígitos corretos" não prova

A conferência é matemática e local. Ela não consulta a Receita Federal, não sabe se o número foi emitido para alguém e não informa se a empresa existe, está ativa ou tem o nome que você espera. Um número com dígitos corretos pode ser fruto de sorteio. Por isso, o validador serve para checar formato e cálculo, nunca para confirmar uma empresa. Para saber se um cadastro é real, use os serviços oficiais de consulta da Receita Federal.

## Onde gerar números para teste

Se você precisa de números com dígitos corretos para alimentar um formulário ou um banco de homologação, escolha "Pessoa jurídica" no [gerador de dados](/pt-br/tech/tool/gerador-de-dados) e, se quiser letras na base, o formato alfanumérico. Cole um dos resultados aqui para ver a conta feita.

## Limites da página

- Confere um número por vez; não há envio de arquivo nem lista.
- Não há opção para escolher outro algoritmo: vale o descrito pela Receita Federal.
- Recarregar a página volta ao exemplo inicial.
