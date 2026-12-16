---
title: 'Price ou SAC: como cada sistema funciona e quanto muda nos juros'
description: Entenda a diferença entre a tabela Price e o Sistema de Amortização Constante, com o mesmo empréstimo calculado nos dois, por que o SAC paga menos juros e o que olhar antes de comparar propostas.
niche: financas
keywords:
  - Price ou SAC
  - tabela Price
  - sistema de amortização constante
  - simulador de financiamento
  - diferença entre SAC e Price
faq:
  - question: Qual é a principal diferença entre Price e SAC?
    answer: Na Price, a parcela é igual do começo ao fim, e a parte de juros é grande no início. No SAC, a amortização é igual todo mês, e a parcela começa maior e diminui.
  - question: Por que o SAC costuma pagar menos juros no total?
    answer: Porque amortiza mais dívida logo no começo, e os juros de cada mês incidem sobre o saldo devedor. Saldo menor mais cedo significa menos juros nos meses seguintes. A taxa é a mesma nos dois.
  - question: A tabela Price cobra juros sobre juros?
    answer: Ela usa juros compostos, como a maioria das operações de crédito, mas a ideia de que há "juros sobre juros" por causa da Price não é o que explica a diferença para o SAC. Quem explica a diferença é o ritmo de amortização do saldo.
  - question: Comparar a parcela inicial basta para escolher?
    answer: Não. A parcela inicial mostra o que cabe no orçamento no começo, mas o total de juros, o prazo, os seguros, as tarifas e o CET também pesam. Compare as propostas pelo CET e simule as parcelas ao longo do prazo.
publishedAt: '2026-12-16'
updatedAt: '2026-12-16'
author: nerdifica
sources:
  - title: Banco Central do Brasil — Nota Técnica nº 56, outubro de 2025
    url: https://www.bcb.gov.br/content/publicacoes/notastecnicas/NT_56_202510.pdf
  - title: Banco Central do Brasil — Resolução CMN nº 4.881/2020 (Custo Efetivo Total)
    url: https://www.bcb.gov.br/content/estabilidadefinanceira/especialnor/Resolu%C3%A7%C3%A3o4881.pdf
  - title: Banco Central do Brasil — Calculadora do Cidadão, financiamento com prestações fixas
    url: https://www3.bcb.gov.br/CALCIDADAO/publico/exibirFormFinanciamentoPrestacoesFixas.do?method=exibirFormFinanciamentoPrestacoesFixas
---

Quem pesquisa um financiamento de imóvel, de veículo ou um empréstimo pessoal logo esbarra em duas siglas: Price e SAC. Os dois são sistemas de amortização, isto é, jeitos de organizar o pagamento de uma dívida em parcelas. Com a mesma taxa e o mesmo prazo, eles produzem parcelas diferentes ao longo do tempo e um custo total diferente. Este texto explica como cada um funciona, mostra o mesmo empréstimo nos dois e aponta o que pesa na hora de comparar. Para fazer as contas com os seus números, use o [simulador de financiamento Price x SAC](/pt-br/financas/tool/simulador-price-sac).

## O que é amortizar

Toda parcela de um financiamento tem duas partes. Uma paga os juros do mês, calculados sobre o saldo devedor, que é o que ainda falta pagar. A outra é a amortização, a parte que realmente reduz a dívida. Parcela é igual a juros mais amortização. Como os juros incidem sobre o saldo, quanto mais rápido o saldo cai, menos juros se pagam nos meses seguintes. Price e SAC diferem justamente no ritmo em que dividem a parcela entre essas duas partes. A taxa, nos dois, é a mesma.

Para o cálculo mês a mês, taxas anuais são convertidas em mensais equivalentes, tema que o artigo sobre [juros compostos](/pt-br/financas/blog/como-calcular-juros-compostos) detalha.

## Como funciona a Price

Na tabela Price, também chamada de sistema francês, a parcela é fixa. Ela é calculada para que, pagando o mesmo valor todo mês, o saldo chegue a zero no último vencimento. A fórmula é parcela = P × i ÷ (1 − (1 + i)^−n), em que P é o valor financiado, i é a taxa mensal em decimal e n é o número de meses.

Como a parcela não muda, a divisão interna muda: no começo, o saldo é alto, os juros são altos e sobra pouco para amortizar. Mês a mês, os juros diminuem e a amortização cresce. A previsibilidade é a vantagem: a parcela é a mesma do primeiro ao último mês, o que facilita planejar o orçamento.

## Como funciona o SAC

No Sistema de Amortização Constante, a amortização é igual todo mês: o valor financiado dividido pelo número de parcelas. Os juros de cada mês são calculados sobre o saldo, e a parcela é a soma da amortização com os juros. Como o saldo cai em linha reta, os juros e a parcela diminuem a cada mês. A primeira parcela é a mais alta, e a última é a mais baixa.

## O mesmo empréstimo nos dois sistemas

Tome um financiamento de R$ 12.000,00 a 1% ao mês, em 12 meses. Os números são redondos, de exemplo, e não representam taxa de mercado.

| Mês | Sistema | Parcela | Juros | Amortização | Saldo |
|---|---|---|---|---|---|
| 1 | Price | R$ 1.066,19 | R$ 120,00 | R$ 946,19 | R$ 11.053,81 |
| 1 | SAC | R$ 1.120,00 | R$ 120,00 | R$ 1.000,00 | R$ 11.000,00 |
| 6 | Price | R$ 1.066,19 | R$ 71,74 | R$ 994,45 | R$ 6.179,05 |
| 6 | SAC | R$ 1.070,00 | R$ 70,00 | R$ 1.000,00 | R$ 6.000,00 |
| 12 | Price | R$ 1.066,19 | R$ 10,56 | R$ 1.055,63 | R$ 0,00 |
| 12 | SAC | R$ 1.010,00 | R$ 10,00 | R$ 1.000,00 | R$ 0,00 |

No total, a Price paga R$ 794,23 de juros e o SAC, R$ 780,00: uma diferença de R$ 14,23. Neste caso, a parcela do SAC fica menor que a da Price a partir do mês 7. Os dois pagam os mesmos R$ 120,00 de juros no primeiro mês, porque o saldo inicial é igual. A diferença surge depois, porque o SAC amortiza R$ 1.000,00 por mês desde o início, enquanto a Price amortiza menos nos primeiros meses.

## Um prazo longo muda a escala

A diferença cresce com o prazo. Considere R$ 200.000,00 a 10% ao ano por 30 anos, que equivalem a cerca de 0,7974% ao mês. Aqui também os números são redondos, de exemplo.

- Na Price, a parcela é de R$ 1.691,78 todo mês, e o total de juros chega a R$ 409.041,39.
- No SAC, a primeira parcela é de R$ 2.150,38 e a última, de R$ 559,99. O total de juros é de R$ 287.866,47.
- A diferença de juros é de R$ 121.174,92, e a parcela do SAC passa a ser menor que a da Price no mês 105, quase no nono ano.

O saldo da Price cai devagar no começo. No mês 120, depois de dez anos de parcelas, ele ainda está em R$ 180.622,49, enquanto no SAC está em R$ 133.333,33. No mês 180, são R$ 161.369,44 contra R$ 100.000,00. A razão é simples: com a parcela fixa de R$ 1.691,78, os juros do primeiro mês, R$ 1.594,83, consomem quase tudo, e só cerca de R$ 97 reduzem a dívida.

## Por que o SAC paga menos juros

O SAC não tem uma taxa menor. A taxa é a mesma. O que muda é que ele amortiza mais cedo, e os juros incidem sobre o saldo: com o saldo caindo mais rápido, sobra menos base para os juros dos meses seguintes. Por isso o SAC acaba pagando menos juros no total, ainda que a primeira parcela seja maior. É um efeito do cronograma de pagamento, não de uma condição mais favorável.

## O que pesa na escolha

Saber que o SAC custa menos em juros não encerra a discussão, porque a comparação depende da situação de cada pessoa. Alguns pontos ajudam a organizar a análise:

- **Parcela inicial que cabe no orçamento.** A primeira parcela do SAC é maior. Se ela não cabe com folga, o sistema pode ficar inviável, mesmo com custo total menor.
- **Prazo.** Quanto mais longo o prazo, maior a diferença de juros entre os sistemas, como mostrou o exemplo de 30 anos.
- **Planos de amortizar.** Quem pretende quitar antes ou pagar valores extras reduz o saldo mais cedo, e isso diminui a diferença prática entre os dois.
- **Renda esperada.** A parcela do SAC cai com o tempo, o que combina com quem espera ver outras despesas crescerem; a da Price dá mais previsibilidade.

O texto não indica um sistema como o certo. A escolha depende do orçamento, do prazo e das condições de cada proposta.

## Taxa de juros e CET

A taxa de juros do contrato não é o custo total. O Custo Efetivo Total, o CET, soma os juros, as tarifas, os seguros e outros encargos, e é calculado conforme regras do Conselho Monetário Nacional. Por isso, compare propostas pelo CET e não só pela taxa de juros: duas ofertas com a mesma taxa podem ter custos totais diferentes. O simulador usa apenas a taxa de juros, então o valor real da parcela de um contrato tende a ser maior por causa de seguros, tarifas e eventual correção do saldo.

## Fontes e conferência

A descrição técnica dos dois sistemas está na Nota Técnica nº 56 do Banco Central, de outubro de 2025. As regras do CET estão na Resolução CMN nº 4.881/2020. Para conferir a parcela da Price do exemplo, a Calculadora do Cidadão do Banco Central tem um módulo de financiamento com prestações fixas. Nada neste artigo é recomendação de investimento, de crédito ou de qualquer produto financeiro; confira as condições do seu contrato nas fontes oficiais e na instituição antes de decidir.
