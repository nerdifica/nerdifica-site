---
title: Guia da calculadora de juros compostos
description: Como usar a calculadora de juros compostos, a fórmula por trás dela, um exemplo conferido e os limites da simulação.
draft_review: true # REVISAR: rascunho escrito por agente (F0.6); revisar texto, números e fontes antes de publicar
sources:
  - title: Banco Central do Brasil — Taxa Selic
    url: https://www.bcb.gov.br/controleinflacao/taxaselic
  - title: Banco Central do Brasil — Cidadania financeira
    url: https://www.bcb.gov.br/cidadaniafinanceira
faq:
  - question: Qual a diferença entre juros simples e juros compostos?
    answer: Nos juros simples, a taxa incide sempre sobre o capital inicial. Nos compostos, incide sobre o capital mais os juros já acumulados. Com R$ 1.000 a 1% ao mês durante 12 meses, os simples rendem R$ 120,00 e os compostos, R$ 126,83.
  - question: A taxa que informo precisa estar no mesmo período do tempo?
    answer: Sim. Se a taxa é mensal, o número de períodos deve estar em meses; se é anual, em anos. A calculadora não converte unidades, apenas aplica a fórmula aos valores digitados.
  - question: Como converter uma taxa anual em mensal?
    answer: Use a taxa equivalente, e não a divisão por 12. Uma taxa de 12% ao ano equivale a (1,12)^(1/12) − 1 ≈ 0,949% ao mês. Dividir por 12 daria 1% ao mês, que acumula mais de 12% em um ano.
  - question: O resultado considera imposto de renda, inflação ou taxas?
    answer: Não. O valor é bruto e nominal. Impostos, tarifas e a perda do poder de compra pela inflação reduzem o ganho real e dependem do produto e da época.
  - question: Posso usar o resultado para decidir um investimento ou um empréstimo?
    answer: Use como referência de ordem de grandeza. Para decidir, confira as condições reais no contrato ou no site da instituição e, se precisar, procure um profissional habilitado.
---

## O que é a calculadora de juros compostos

Esta ferramenta mostra quanto um valor cresce quando os juros de cada período são somados ao capital e passam a render também. É o efeito conhecido como "juros sobre juros". Serve tanto para entender uma aplicação que cresce com o tempo quanto uma dívida que cresce se ninguém a paga.

Ela é uma ferramenta de estudo e de simulação. Não recomenda produto algum e não consulta taxas de nenhuma instituição: o resultado depende só dos três números que você digita.

## Como usar

1. Em **Capital inicial**, informe o valor de partida, por exemplo 1000.
2. Em **Taxa de juros (% ao período)**, digite a taxa como porcentagem. Para 1%, digite 1; para meio por cento, 0,5.
3. Em **Número de períodos**, informe por quantos períodos a taxa será aplicada.
4. Leia o **Montante final** (capital mais juros) e os **Juros acumulados** (só a parte que rendeu). Os valores aparecem com duas casas decimais, e o resultado muda enquanto você edita os campos.

O ponto mais importante é manter a coerência: taxa mensal pede tempo em meses, taxa anual pede tempo em anos. A calculadora não faz essa conversão sozinha.

## A fórmula

O cálculo usa a fórmula clássica da matemática financeira:

```
M = C × (1 + i)^t
```

- **M** é o montante final;
- **C** é o capital inicial;
- **i** é a taxa por período, em forma decimal (1% vira 0,01);
- **t** é o número de períodos.

Os juros acumulados são simplesmente J = M − C. Na ferramenta, a taxa é digitada em porcentagem e dividida por 100 antes de entrar na fórmula.

## Exemplo calculado

Suponha R$ 1.000,00 a 1% ao mês durante 12 meses.

- i = 1% = 0,01
- (1,01)^12 ≈ 1,126825
- M = 1.000 × 1,126825 ≈ **R$ 1.126,83**
- J = 1.126,83 − 1.000 = **R$ 126,83**

Para comparar, no regime de juros simples o rendimento seria 1.000 × 0,01 × 12 = R$ 120,00. A diferença de R$ 6,83 é o efeito dos juros que renderam juros. Com mais tempo ou taxas maiores, essa diferença cresce de forma acelerada, e é por isso que o prazo pesa tanto.

Um segundo caso: R$ 5.000,00 a 0,8% ao mês por 24 meses. (1,008)^24 ≈ 1,210745, então M ≈ R$ 6.053,73 e os juros somam R$ 1.053,73. Você pode digitar esses valores na calculadora para conferir.

## Taxa anual e taxa mensal

Um erro comum é dividir a taxa anual por 12 para obter a mensal. Isso funciona no regime simples, mas não no composto. A taxa mensal equivalente a uma taxa anual i_a é (1 + i_a)^(1/12) − 1. Para 12% ao ano, isso dá cerca de 0,949% ao mês. Se preferir trabalhar em anos, basta digitar a taxa anual e o tempo em anos.

Para acompanhar a taxa básica de juros da economia, que influencia muitos produtos financeiros, consulte a página da Selic no Banco Central, indicada em "Fontes" abaixo.

## Limitações

- Não há aportes mensais: o capital é aplicado uma única vez no início.
- O resultado é **bruto**: não desconta imposto de renda, IOF, tarifas nem inflação.
- A taxa é constante em todos os períodos; taxas reais variam, principalmente as pós-fixadas.
- Os valores são mostrados com duas casas decimais e sem símbolo de moeda nem separador de milhar. Entradas muito grandes de períodos podem gerar números enormes ou resultados sem sentido prático.
- A ferramenta não faz parte de nenhuma oferta e não substitui a simulação oficial da instituição financeira.

## Para ir além

O artigo [Como calcular juros compostos](/pt-br/financas/blog/como-calcular-juros-compostos) explica o conceito passo a passo. Veja também a [lista de artigos de finanças](/pt-br/financas/blog) e as demais ferramentas do [nicho de finanças](/pt-br/financas). Para entender melhor produtos, taxas e direitos do consumidor, a área de Cidadania financeira do Banco Central reúne material educativo oficial.
