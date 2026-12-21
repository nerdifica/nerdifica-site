---
title: Como usar o simulador de financiamento Price x SAC
description: Guia campo a campo do simulador que compara Price e SAC, com a leitura dos cartões, do mês da virada, do gráfico do saldo devedor e da tabela de parcelas, além dos motivos de a parcela do banco ser diferente.
sources:
  - title: Banco Central do Brasil — Nota Técnica nº 56, outubro de 2025
    url: https://www.bcb.gov.br/content/publicacoes/notastecnicas/NT_56_202510.pdf
  - title: Banco Central do Brasil — Calculadora do Cidadão, financiamento com prestações fixas
    url: https://www3.bcb.gov.br/CALCIDADAO/publico/exibirFormFinanciamentoPrestacoesFixas.do?method=exibirFormFinanciamentoPrestacoesFixas
faq:
  - question: Onde encontro a taxa efetiva para preencher o campo?
    answer: No contrato ou na proposta, junto das condições do crédito. Procure a taxa de juros efetiva, ao mês ou ao ano, e não a taxa nominal. Se só houver o CET, saiba que ele inclui tarifas e seguros e, por isso, é maior que a taxa de juros.
  - question: O que é o mês da virada?
    answer: É o primeiro mês em que a parcela do SAC passa a ser menor que a do Price. Antes dele, a parcela do SAC é maior. Se os dois sistemas tiverem a mesma parcela do começo ao fim, como em uma taxa zero, o simulador não mostra virada.
  - question: Por que o simulador mostra dois valores de taxa quando escolho "ao ano"?
    answer: Porque o cálculo roda mês a mês. A taxa anual é convertida em uma taxa mensal equivalente, e esse número aparece no painel para você conferir a conversão.
  - question: Posso simular um financiamento com entrada?
    answer: Sim, mas desconte a entrada antes. O campo pede o valor que será de fato financiado, já sem ela. O simulador não tem campo para entrada nem para amortizações extras.
updatedAt: '2026-12-16'
---

## Para que serve este simulador

O simulador compara dois jeitos de pagar o mesmo empréstimo: a tabela Price, de parcela fixa, e o Sistema de Amortização Constante, o SAC, em que a parcela começa maior e cai todo mês. Você informa o valor financiado, a taxa e o prazo, e a página mostra os dois sistemas lado a lado, com o custo em juros de cada um, um gráfico do saldo devedor e a tabela mês a mês.

A ferramenta é para estudar e entender a diferença, não para escolher uma proposta. Ela não consulta taxas de instituição nenhuma e não diz qual sistema contratar. O resultado depende só dos três campos que você preenche. Para entender de onde vêm as diferenças, leia o artigo [Price ou SAC: como cada sistema funciona](/pt-br/financas/blog/price-ou-sac-diferencas).

## Como preencher cada campo

1. **Valor financiado.** Digite o valor que o banco vai emprestar, já descontada a entrada. Ao sair do campo, o número é reformatado com vírgula e separador de milhar. O limite é de R$ 100.000.000,00.
2. **Taxa de juros.** Digite o número sem o símbolo de porcentagem e escolha "ao mês" ou "ao ano". Aceitamos vírgula ou ponto como separador decimal. O limite é de 50% ao mês ou 1.000% ao ano.
3. **Prazo.** Informe um número inteiro e escolha entre meses e anos. O prazo vai de 1 a 600 meses, que equivalem a 50 anos.

O resultado se atualiza enquanto você digita. Campos fora da faixa ganham uma borda de destaque e uma mensagem explicando o que é aceito. Enquanto houver erro, o resultado fica oculto, para você não ler um número calculado com dado inválido. A página abre com um exemplo preenchido, de 200.000,00 a 10% ao ano por 30 anos, só para você ver a ferramenta funcionando: troque pelos seus números.

## Onde achar a taxa efetiva no contrato

Use a taxa efetiva de juros do contrato, que costuma aparecer ao mês e ao ano. A taxa nominal, quando existe, não é a que incide mês a mês e leva a resultados diferentes. Se a proposta só traz o Custo Efetivo Total, o CET, lembre que ele soma juros, tarifas, seguros e outros encargos: usá-lo no lugar da taxa de juros faz o simulador superestimar os juros. Na dúvida, peça à instituição a taxa de juros efetiva separada do CET.

## Como ler os cartões

O simulador mostra um cartão para a Price e outro para o SAC, na mesma ordem, cada um com quatro números:

- **Primeira parcela:** o valor do primeiro mês. Na Price, é o mesmo de todos os meses; no SAC, é o maior.
- **Última parcela:** o valor do último mês. No SAC, é bem menor que a primeira.
- **Total de juros:** a soma dos juros de todos os meses, o custo do dinheiro emprestado.
- **Total pago:** a soma de todas as parcelas, ou seja, o valor financiado mais os juros.

Abaixo dos cartões, uma frase resume a comparação: quanto a primeira parcela do SAC é maior, quanto ele paga a menos de juros e a partir de que mês a parcela dele fica menor.

## O mês da virada

A virada é o primeiro mês em que a parcela do SAC fica menor que a do Price. Em prazos longos, ela chega bem depois do começo, porque o SAC só ultrapassa a Price quando o saldo já caiu bastante. Quando os dois sistemas têm a mesma parcela do começo ao fim, o que acontece com taxa zero ou com prazo de um mês, não há virada, e o simulador diz que os dois custam o mesmo. Se a frase não mencionar o mês, é porque ele não existe para os seus dados.

## Como ler o gráfico do saldo devedor

O gráfico mostra quanto ainda falta pagar, do mês zero até o último. A linha tracejada é a Price e a contínua é o SAC, e as duas começam no valor financiado e terminam em zero. No SAC o saldo cai em linha reta. Na Price ele cai devagar no início, porque grande parte da parcela inicial é de juros, e acelera depois. Passe o mouse ou toque no gráfico para ver o saldo exato de cada sistema em cada mês.

## Como ler a tabela de parcelas

A tabela traz, para cada mês, a parcela, os juros, a amortização e o saldo de cada sistema. Ela abre com os 12 primeiros meses; o botão "mostrar todas" libera o restante do prazo. Em telas pequenas, dois botões, "Price" e "SAC", alternam qual sistema aparece, e a tabela rola para os lados dentro da própria caixa, sem arrastar a página inteira. A amortização é a parte da parcela que de fato reduz a dívida: parcela menos juros.

## Por que a parcela do banco é diferente

Mesmo com a taxa certa, o valor da proposta quase nunca bate com o do simulador. Entram na conta do contrato:

- **Seguros** obrigatórios, que costumam ser cobrados todo mês junto da parcela.
- **Tarifas** de avaliação, de administração e outras previstas no contrato.
- **Correção monetária** de alguns financiamentos, que reajusta o saldo por um índice.
- **Datas:** a contagem real de dias entre o desembolso e o vencimento muda os juros do primeiro mês.
- **Arredondamento:** as instituições arredondam a cada parcela, o que gera diferenças de centavos.

Para conferir a conta base, a Calculadora do Cidadão do Banco Central faz a simulação de financiamento com prestações fixas, e o artigo traz um exemplo para você comparar.

## Limitações do simulador

- Não calcula seguros, tarifas, IOF, correção, nem o CET.
- Não tem campo de entrada, carência nem amortização extra.
- A taxa é constante em todo o prazo e a parcela é mensal.
- Os resultados são estimativas educativas. Nada nesta página é recomendação de investimento ou de crédito: confira as condições no contrato e nas fontes oficiais antes de decidir.
