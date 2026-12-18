---
title: 'Regra dos 72: em quanto tempo o dinheiro dobra'
description: Aprenda a regra dos 72 para estimar de cabeça em quanto tempo um valor dobra com juros compostos, veja a conta exata ao lado, quando a regra erra e como conferir o resultado na calculadora.
niche: financas
keywords:
  - regra dos 72
  - quanto tempo para dobrar o dinheiro
  - regra dos 72 juros compostos
  - tempo para dobrar o capital
faq:
  - question: A regra dos 72 funciona com taxa ao mês?
    answer: Funciona, desde que a taxa e o resultado usem a mesma unidade. Com 1% ao mês, 72 dividido por 1 dá 72 meses, ou seja, 6 anos. A conta exata dá cerca de 69,66 meses, então a regra erra por pouco mais de 3%. O erro vem da taxa, não da unidade de tempo.
  - question: É melhor usar 70 ou 72?
    answer: Depende da taxa. Para taxas baixas, de 1% a 4% por período, o 70 (ou até o 69) chega mais perto da conta exata. Perto de 8% o 72 acerta quase em cheio, e para taxas mais altas o resultado da regra já fica abaixo do real, qualquer que seja o número escolhido entre os dois.
  - question: A regra considera aportes mensais?
    answer: Não. Ela vale para um valor aplicado uma única vez, sem novos depósitos e sem retiradas. Com aportes regulares, o tempo para dobrar muda, e a simulação certa é a da calculadora de juros compostos com aporte mensal.
  - question: Existe regra para triplicar?
    answer: Existe uma versão aproximada, que usa 114 no lugar de 72. A 8% por período, 114 dividido por 8 dá 14,25, e a conta exata dá 14,27. Assim como a regra dos 72, ela perde precisão quando a taxa se afasta da faixa intermediária.
publishedAt: '2026-12-18'
author: nerdifica
sources:
  - title: MacTutor, Universidade de St Andrews — Pacioli e a regra dos 72
    url: https://mathshistory.st-andrews.ac.uk/Extras/Pacioli_logarithm/
  - title: Banco Central do Brasil — Cidadania financeira
    url: https://www.bcb.gov.br/cidadaniafinanceira
---

A regra dos 72 é um atalho de cálculo mental: divida 72 pela taxa de juros em percentual e você tem o número aproximado de períodos que um valor leva para dobrar. Não precisa de calculadora nem de fórmula com logaritmo. Neste texto você vê como a regra funciona, de onde vem o número 72, em quais taxas ela acerta e em quais ela erra, e como conferir o resultado com a conta exata. Todos os exemplos usam taxas redondas, escolhidas só para ilustrar, e não representam nenhuma taxa de mercado.

## A regra em uma linha

**Número de períodos para dobrar ≈ 72 ÷ taxa (em %)**

A taxa e o período precisam estar na mesma unidade. Se a taxa é ao ano, o resultado vem em anos. Se a taxa é ao mês, o resultado vem em meses. A regra vale para juros compostos, aqueles em que o rendimento de cada período entra na base do período seguinte. Se você ainda não domina essa ideia, vale ler antes o artigo sobre [juros compostos, fórmula e exemplos](/pt-br/financas/blog/como-calcular-juros-compostos), que explica o mecanismo em detalhe.

## Três exemplos rápidos

- **6% ao ano:** 72 ÷ 6 = 12. O valor dobra em cerca de 12 anos.
- **8% ao ano:** 72 ÷ 8 = 9. O valor dobra em cerca de 9 anos.
- **1% ao mês:** 72 ÷ 1 = 72. O valor dobra em cerca de 72 meses, o que equivale a 6 anos.

Em todos eles a conta cabe de cabeça. Esse é o grande valor da regra: dar uma ordem de grandeza em segundos, antes de abrir qualquer planilha.

## A conta exata ao lado da regra

A regra é uma aproximação. O número exato de períodos vem de uma fórmula com logaritmos:

**n = ln(2) ÷ ln(1 + taxa)**

Aqui, a taxa entra na forma decimal (8% vira 0,08) e ln é o logaritmo natural, tecla disponível em qualquer calculadora científica. A origem é simples: queremos o valor de n em que (1 + taxa) elevado a n seja igual a 2.

A tabela compara os dois resultados para taxas de 1% a 36% por período:

| Taxa por período | Regra dos 72 | Conta exata | Erro da regra |
|---|---|---|---|
| 1% | 72,0 | 69,66 | +3,4% |
| 2% | 36,0 | 35,00 | +2,8% |
| 4% | 18,0 | 17,67 | +1,9% |
| 6% | 12,0 | 11,90 | +0,9% |
| 8% | 9,0 | 9,01 | −0,1% |
| 10% | 7,2 | 7,27 | −1,0% |
| 12% | 6,0 | 6,12 | −1,9% |
| 18% | 4,0 | 4,19 | −4,5% |
| 24% | 3,0 | 3,22 | −6,9% |
| 36% | 2,0 | 2,25 | −11,3% |

Erro positivo significa que a regra aponta um prazo maior que o real. Erro negativo, que ela aponta um prazo menor.

## Por que justamente 72

Para taxas muito pequenas, o número "certo" para a regra seria 100 × ln(2), que vale aproximadamente 69,3. Em outras palavras, a conta exata converge para 69,3 ÷ taxa quando a taxa tende a zero. Então por que se ensina 72?

Há dois motivos. O primeiro é que 72 compensa a distorção que aparece em taxas um pouco maiores, e dá um resultado quase exato perto de 8%, que é uma faixa comum nos exemplos de matemática financeira. O segundo é prático: 72 tem muitos divisores (2, 3, 4, 6, 8, 9 e 12), o que torna a divisão de cabeça muito mais fácil do que com 69 ou 70. Dividir 72 por 6, 8, 9 ou 12 dá número inteiro, e isso pesa mais no dia a dia do que alguns décimos de precisão.

## Quando a regra erra

Pela tabela, o padrão é claro:

- **Perto de 8%**, a regra acerta quase em cheio. A 8%, o erro é de apenas −0,1%.
- **Em taxas baixas**, ela superestima o tempo. A 1% por período, aponta 72 quando o exato é 69,66.
- **Em taxas altas**, ela subestima o tempo. A 36% por período, aponta 2 quando o exato é 2,25.

Se você trabalha com taxas baixas, de 1% a 3%, usar 69 ou 70 no lugar de 72 aproxima mais o resultado. Para taxas muito altas, o ideal é abandonar o atalho e usar a conta exata.

## A conta ao contrário: que taxa dobra o valor em N anos

A regra também funciona na direção oposta. Se você quer saber que taxa faz um valor dobrar em N períodos, divida 72 por N. A tabela abaixo compara o resultado da regra com a taxa exata, que vem de 2 elevado a 1/N, menos 1:

| Prazo para dobrar | Taxa pela regra | Taxa exata |
|---|---|---|
| 5 anos | 14,4% ao ano | 14,87% ao ano |
| 6 anos | 12% ao ano | 12,25% ao ano |
| 10 anos | 7,2% ao ano | 7,18% ao ano |

Em prazos longos, que correspondem a taxas menores, a regra fica muito próxima do exato. Em prazos curtos, a taxa necessária é alta e a aproximação perde precisão.

## Outros usos da regra

A regra não se limita a aplicações. Qualquer grandeza que cresce a uma taxa composta constante segue a mesma lógica.

- **Preços que sobem:** se um preço sobe 4% ao ano, ele dobra em cerca de 18 anos (a conta exata dá 17,67). É uma forma intuitiva de ver como uma inflação aparentemente pequena corrói o poder de compra ao longo do tempo.
- **Dívida sem pagamento:** uma dívida que cresce 12% ao mês e não é paga dobra em cerca de 6 meses (a conta exata dá 6,12). O mesmo mecanismo que faz um valor crescer a favor de quem aplica trabalha contra quem deve, e quanto maior a taxa, mais rápido o dobro chega.

Esses números são exemplos para treinar o raciocínio. Para qualquer situação real, confira as taxas contratadas e os custos do seu caso.

## O que a regra ignora

A regra dos 72 é uma estimativa simples e, por isso, deixa de fora vários elementos que mudam o resultado no mundo real:

- **Aportes e retiradas:** ela supõe um valor único, sem depósitos nem saques.
- **Imposto:** o rendimento líquido pode ser menor que o bruto.
- **Tarifas e custos:** qualquer cobrança reduz a taxa efetiva.
- **Inflação:** dobrar o valor nominal não significa dobrar o poder de compra.
- **Taxa variável:** se a taxa muda ao longo do tempo, a conta com um número único perde o sentido.

Por isso, trate o resultado como ordem de grandeza e nunca como previsão. Nenhuma regra de cabeça garante que um valor vai dobrar, e este texto não é recomendação de investimento, de crédito ou de qualquer produto.

## De onde veio a regra

O registro mais antigo conhecido está no livro *Summa de arithmetica*, de Luca Pacioli, publicado em 1494. Pacioli apresenta a regra sem explicar de onde ela saiu e dá como exemplo uma taxa de 6% ao ano, com prazo de 12 anos para dobrar, exatamente o que a conta de 72 ÷ 6 produz. A história está resumida na página do MacTutor, da Universidade de St Andrews, listada nas fontes deste artigo. Mais de cinco séculos depois, o atalho continua sendo ensinado porque é fácil de lembrar e razoavelmente preciso.

## Como conferir na calculadora

Para ver a regra funcionando com números concretos, use a [calculadora de juros compostos](/pt-br/financas/tool/calculadora-juros) com os seguintes dados: valor inicial de R$ 1.000,00, aporte mensal zerado, taxa de 8% ao ano e prazo de 9 anos. O resultado fica em cerca de R$ 1.999,00, praticamente o dobro, como a regra prevê.

Outras conferências que você pode fazer:

| Cenário | Valor final |
|---|---|
| 1.000 a 1% ao mês por 70 meses | 2.006,76 (primeiro mês em que passa do dobro) |
| 1.000 a 1% ao mês por 72 meses | 2.047,10 |
| 1.000 a 8% ao ano por 9 anos | 1.999,00 |
| 1.000 a 6% ao ano por 12 anos | 2.012,20 |

Repare no caso de 1% ao mês: pela conta exata, o valor passa do dobro no mês 70, e não no mês 72 que a regra aponta. É a diferença de 3,4% da tabela vista na prática.

## Resumo

- Divida 72 pela taxa em % para estimar quantos períodos o valor leva para dobrar.
- Taxa e período devem estar na mesma unidade.
- A regra acerta melhor perto de 8%, superestima o prazo em taxas baixas e o subestima em taxas altas.
- Para taxas baixas, 69 ou 70 se aproxima mais do resultado exato.
- A conta exata é n = ln(2) ÷ ln(1 + taxa).
- A regra ignora aportes, imposto, tarifas, inflação e variação da taxa.

Para simular com os seus próprios números, abra a [calculadora de juros compostos](/pt-br/financas/tool/calculadora-juros) e compare o resultado com a estimativa de cabeça. Quem quiser aprofundar a parte de aportes, taxa equivalente e juros reais encontra tudo no artigo sobre [juros compostos](/pt-br/financas/blog/como-calcular-juros-compostos).
