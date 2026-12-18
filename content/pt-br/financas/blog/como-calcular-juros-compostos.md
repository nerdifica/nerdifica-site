---
title: 'Juros compostos: fórmula, exemplos e como calcular com aporte mensal'
description: Entenda o que são juros compostos, compare com juros simples, aprenda a fórmula com e sem aporte mensal, a taxa equivalente, o efeito da inflação e o peso nas dívidas, tudo com exemplos numéricos.
niche: financas
keywords:
  - juros compostos
  - como calcular juros compostos
  - fórmula de juros compostos
  - juros compostos com aporte mensal
  - taxa equivalente
faq:
  - question: Por que os juros compostos são chamados de "juros sobre juros"?
    answer: Porque, a cada período, a taxa incide sobre o saldo inteiro, que já contém os juros dos períodos anteriores. Assim, os rendimentos passam a render também, e o crescimento acelera com o tempo.
  - question: Taxa de 12% ao ano é o mesmo que 1% ao mês?
    answer: Não. Aplicar 1% ao mês por doze meses rende cerca de 12,68%. A taxa mensal equivalente a 12% ao ano é de aproximadamente 0,9489%, obtida com a raiz doze de 1,12, e não com a divisão por doze.
  - question: Juros compostos funcionam a favor ou contra mim?
    answer: Dos dois lados. Em uma aplicação, o saldo cresce com o efeito acumulado. Em uma dívida sem pagamento, o valor devido cresce do mesmo jeito, e é por isso que atrasos no rotativo do cartão ou no cheque especial ficam caros com rapidez.
  - question: Qual a diferença entre juro nominal e juro real?
    answer: O nominal é o percentual contratado. O real desconta a inflação do período e mostra quanto o seu poder de compra de fato aumentou ou diminuiu.
  - question: O tempo pesa mais que a taxa?
    answer: Nos primeiros períodos, o aporte pesa mais que o rendimento. Com o passar dos anos, os juros sobre o saldo acumulado ganham peso, e o prazo passa a ser um dos fatores mais importantes do resultado final.
publishedAt: '2026-07-13'
updatedAt: '2026-12-18'
author: nerdifica
sources:
  - title: Banco Central do Brasil — Cidadania financeira
    url: https://www.bcb.gov.br/cidadaniafinanceira
  - title: Banco Central do Brasil — Calculadora do Cidadão
    url: https://www3.bcb.gov.br/CALCIDADAO/publico/exibirFormCorrecaoValores.do?method=exibirFormCorrecaoValores
  - title: Banco Central do Brasil — Taxa Selic
    url: https://www.bcb.gov.br/controleinflacao/taxaselic
---

## O que são juros compostos

Juros compostos são aqueles em que a taxa de cada período incide sobre o capital inicial somado a todos os juros já acumulados. Na prática, o rendimento de hoje vira parte da base de cálculo de amanhã. Por isso a expressão popular "juros sobre juros".

Esse mecanismo é a regra na maior parte das operações financeiras: aplicações, financiamentos, empréstimos e cartões. Entendê-lo ajuda a avaliar tanto o que um dinheiro guardado pode virar quanto o que uma dívida pode custar. Se quiser testar números enquanto lê, abra a [calculadora de juros compostos com aporte mensal](/pt-br/financas/tool/calculadora-juros).

## Juros simples e juros compostos lado a lado

Nos juros simples, a taxa incide sempre sobre o valor inicial, e o rendimento é o mesmo em todos os períodos. Nos compostos, a base cresce a cada período. Veja R$ 1.000,00 a 1% ao mês durante três meses:

| Mês | Juros simples (saldo) | Juros compostos (saldo) |
|---|---|---|
| 1 | R$ 1.010,00 | R$ 1.010,00 |
| 2 | R$ 1.020,00 | R$ 1.020,10 |
| 3 | R$ 1.030,00 | R$ 1.030,30 |

A diferença parece pequena no começo, mas se amplia. Em doze meses, os juros simples somam R$ 120,00 de rendimento, enquanto os compostos chegam a R$ 126,83. Quanto mais longo o prazo, maior fica essa distância.

## A fórmula e cada um dos seus termos

Sem aportes, o montante é dado por:

```
M = C × (1 + i)^n
```

- **M** é o montante, ou seja, o saldo no fim do prazo;
- **C** é o capital, o valor aplicado no começo;
- **i** é a taxa de cada período, escrita em forma decimal: 1% vira 0,01;
- **n** é o número de períodos, na mesma unidade da taxa.

O ponto de atenção é a coerência: taxa mensal pede prazo em meses, taxa anual pede prazo em anos. Misturar as unidades é a causa mais comum de resultados absurdos.

## Exemplo passo a passo

Considere um capital de R$ 1.000,00, taxa de 1% ao mês e prazo de 12 meses. Primeiro, escrevemos a taxa em decimal: i = 0,01. Depois, calculamos o fator de crescimento: 1,01 elevado a 12 dá aproximadamente 1,126825. Por fim, multiplicamos pelo capital: 1.000 × 1,126825 = R$ 1.126,83.

Os juros somam, portanto, R$ 126,83. Observe que o último mês rende mais que o primeiro: no mês 1 os juros foram de R$ 10,00, e no mês 12 passam de R$ 11,00, porque a base já cresceu.

## Juros compostos com aporte mensal

Quando há um depósito fixo A ao fim de cada mês, o montante passa a ser:

```
M = C × (1 + i)^n + A × ((1 + i)^n − 1) / i
```

A primeira parte é o capital inicial crescendo. A segunda é a soma de todos os aportes, cada um rendendo pelo tempo que ficou no saldo. Se a taxa for zero, a fórmula se resume a M = C + A × n, porque não há rendimento.

Exemplo: R$ 1.000,00 de capital inicial, aporte de R$ 200,00 por mês, 1% ao mês, durante 12 meses. O fator (1,01)^12 continua em 1,126825. A primeira parte vale R$ 1.126,83. A segunda vale 200 × 0,126825 / 0,01, ou seja, R$ 2.536,50. O total é de R$ 3.663,33, dos quais R$ 3.400,00 saíram do bolso e R$ 263,33 vieram de juros.

## Taxa ao ano e taxa ao mês: a taxa equivalente

Uma taxa anual não vira mensal dividindo por doze. Como os juros se acumulam, a taxa mensal equivalente é a raiz doze de (1 + taxa anual), menos um:

```
i_mensal = (1 + i_anual)^(1/12) − 1
```

Para 12% ao ano, o resultado é de aproximadamente 0,9489% ao mês. Se você dividisse por doze, chegaria a 1% ao mês, que ao longo de um ano acumula cerca de 12,68%, e não os 12% de partida. Com a taxa equivalente, R$ 10.000,00 por cinco anos viram R$ 17.623,42, igual a 10.000 × 1,12 elevado a 5.

## Juros nominais e juros reais

A taxa contratada é a nominal. Ela não considera que os preços sobem e que o mesmo valor compra menos com o tempo. A taxa real corrige isso:

```
taxa real = (1 + taxa nominal) / (1 + inflação) − 1
```

Com números redondos: uma aplicação que rende 10% no ano, em um período de inflação de 5%, tem ganho real de 1,10 / 1,05 − 1, ou cerca de 4,76%. O saldo cresceu 10%, mas o poder de compra cresceu menos da metade disso. Para acompanhar a inflação e a taxa básica de juros, consulte as páginas do Banco Central listadas nas fontes. Esta página não cita índices atuais porque eles mudam e precisam de data de referência.

## Juros compostos nas dívidas

A mesma matemática funciona contra quem deve. Em dívidas como o rotativo do cartão de crédito e o cheque especial, os juros não pagos entram na base do mês seguinte. Um saldo devedor que não é quitado cresce de forma acelerada, e a parcela mínima do cartão pode cobrir pouco além dos juros.

As taxas cobradas variam por instituição e por época. Para ver números reais, consulte as estatísticas de crédito e de juros divulgadas pelo Banco Central do Brasil, em vez de confiar em valores de memória. Em geral, quitar primeiro a dívida de taxa mais alta é uma ideia ensinada em educação financeira, mas a decisão depende da sua situação.

## Como usar o conceito com cuidado

Os exemplos acima partem de taxa constante, sem imposto, sem tarifas e sem inflação. Produtos reais têm regras próprias, e a taxa pode mudar durante o prazo. A simulação serve para entender a lógica e a ordem de grandeza, não para prever um valor garantido.

Para estimar de cabeça em quanto tempo um valor dobra, veja o artigo sobre a [regra dos 72](/pt-br/financas/blog/regra-dos-72).

Um uso simples é testar a sensibilidade: o que muda se o prazo dobrar, se o aporte subir um pouco ou se a taxa for menor do que a esperada? Outra ideia é simular o que o seu [13º salário](/pt-br/financas/tool/calculadora-13-salario) renderia se fosse guardado por alguns anos, apenas como exercício. Nada aqui é recomendação de investimento, de crédito ou de qualquer produto financeiro.

## Resumo

- Juros compostos incidem sobre o saldo inteiro, juros incluídos.
- Com aportes, o montante soma o capital crescido e os depósitos crescidos.
- Taxa anual se converte com raiz doze, não com divisão por doze.
- Para o poder de compra, olhe a taxa real, descontada a inflação.
- O mesmo efeito acelera as dívidas que não são pagas.

Para fazer as contas com os seus números, use a [calculadora de juros compostos](/pt-br/financas/tool/calculadora-juros) e acompanhe a evolução no gráfico e na tabela. O passo a passo dos campos está no guia da ferramenta.
