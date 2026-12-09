---
title: Como usar a calculadora de juros compostos com aportes
description: Guia campo a campo da calculadora de juros compostos com aporte mensal, com a leitura do resultado, do gráfico de evolução e da tabela por ano ou mês a mês, além dos limites da simulação.
sources:
  - title: Banco Central do Brasil — Calculadora do Cidadão
    url: https://www3.bcb.gov.br/CALCIDADAO/publico/exibirFormCorrecaoValores.do?method=exibirFormCorrecaoValores
  - title: Banco Central do Brasil — Cidadania financeira
    url: https://www.bcb.gov.br/cidadaniafinanceira
faq:
  - question: O aporte entra no começo ou no fim do mês?
    answer: No fim. A calculadora faz os juros do mês incidirem sobre o saldo que já existia e só depois soma o aporte, que começa a render a partir do mês seguinte. Se você costuma depositar logo no início do mês, o resultado real pode ser um pouco maior que o simulado.
  - question: Por que a tabela abre mostrando anos e não meses?
    answer: Para prazos acima de 24 meses, a leitura por ano é mais curta e deixa a tendência mais visível. Use o botão "mês a mês" quando quiser conferir cada depósito. Em prazos de até dois anos, a tabela já abre mês a mês.
  - question: Posso deixar o valor inicial em zero?
    answer: Pode, desde que haja um aporte mensal maior que zero. Se os dois campos ficarem zerados, a calculadora pede que você informe pelo menos um deles, em vez de mostrar um resultado vazio.
  - question: O que significa "mostrar todas" embaixo da tabela mês a mês?
    answer: Para não alongar a página, a tabela mensal exibe as 60 primeiras linhas. O botão libera o restante, até o último mês do prazo escolhido.
  - question: Digitei 1,5 e o resultado parece pequeno. O que verificar?
    answer: Confira o seletor ao lado da taxa. Se estiver em "ao ano", 1,5% é uma taxa baixa, mas se você pensava em 1,5% ao mês, troque para "ao mês". O mesmo vale para o prazo, que pode estar em anos ou em meses.
updatedAt: '2026-12-09'
---

## Para que serve esta calculadora

Esta ferramenta simula quanto um dinheiro aplicado cresce quando os rendimentos de cada mês se somam ao saldo. Você informa quanto tem no começo, quanto pretende guardar a cada mês, a taxa e por quanto tempo, e a página devolve o valor final, quanto saiu do seu bolso e quanto veio de juros. Também mostra a evolução em um gráfico e em uma tabela.

Ela serve para estudar cenários, comparar prazos e entender a ordem de grandeza de uma meta. Não consulta taxas de instituição nenhuma e não indica produto: o resultado depende apenas dos quatro campos que você preenche. Para entender o conceito por trás dos números, leia o artigo [como calcular juros compostos](/pt-br/financas/blog/como-calcular-juros-compostos).

## Como preencher cada campo

1. **Valor inicial.** Digite quanto você aplica no começo, por exemplo 1.000,00. Se pretende apenas fazer depósitos mensais, deixe em zero. Ao sair do campo, o valor é reformatado com vírgula e separador de milhar.
2. **Aporte mensal.** Informe quanto será somado ao saldo ao fim de cada mês. O valor é sempre o mesmo ao longo de todo o prazo; a ferramenta não reajusta o aporte com o tempo.
3. **Taxa de juros.** Digite o número sem o símbolo de porcentagem e escolha ao lado se ele é "ao mês" ou "ao ano". Aceitamos vírgula ou ponto como separador decimal.
4. **Prazo.** Digite um número inteiro e escolha entre meses e anos. O limite é de 600 meses, que equivalem a 50 anos.

O resultado se atualiza enquanto você digita. Se algum campo estiver fora do limite, ele ganha uma borda de destaque e uma mensagem logo abaixo, explicando a faixa aceita. Enquanto houver erro, o resultado fica oculto para você não ler um número calculado com dado inválido.

## Cuidados ao digitar a taxa

O erro mais comum é misturar a unidade da taxa com a do prazo. A calculadora não adivinha o que você quis dizer: ela usa exatamente o que está escolhido nos seletores. Antes de ler o resultado, confira se a taxa e o prazo estão na unidade que você tinha em mente.

Quando a taxa é anual, a ferramenta converte para mensal antes de calcular e mostra a taxa mensal equivalente no painel de resultado. Esse número ajuda a conferir se a conversão bate com o que a sua instituição informou. Taxas com muitas casas decimais podem ser digitadas inteiras, sem arredondar.

## Como ler o resultado

- **Montante final:** é o saldo ao fim do prazo, já somando tudo o que você depositou e tudo o que rendeu. É o número em destaque.
- **Total investido:** o valor inicial mais todos os aportes mensais. É o dinheiro que saiu do seu bolso.
- **Juros acumulados:** a diferença entre o montante e o total investido, acompanhada da fatia do montante que veio dos juros. Quanto maior o prazo, maior costuma ser essa fatia.
- **Prazo:** a duração em meses, com a conversão para anos e meses quando passar de doze.

Um leitor de tela anuncia o montante e os juros uma vez por mudança, cerca de um segundo depois da última tecla, para não interromper a digitação.

## Como ler o gráfico de evolução

O gráfico usa barras empilhadas. A parte escura de cada barra é o total investido até aquele período, e a parte colorida são os juros acumulados. A altura inteira da barra é o saldo. Em prazos de até 24 meses, há uma barra por mês; acima disso, uma barra por ano.

Quando o prazo tem dois anos ou mais e os juros dos últimos doze meses superam os dos primeiros doze, uma frase abaixo do gráfico compara os dois valores com os seus números. Passe o mouse ou toque em uma barra para ver os valores exatos. Quem não enxerga o gráfico encontra os mesmos números na tabela, logo abaixo.

## Como ler a tabela

A tabela traz, para cada período, os aportes feitos, os juros daquele período, o total investido, os juros acumulados e o saldo. Em prazos longos, ela abre por ano. O último ano pode aparecer incompleto, por exemplo "Ano 3 (6 meses)", quando o prazo não é múltiplo de doze.

Use os botões "por ano" e "mês a mês" para alternar. A visão mensal mostra as primeiras 60 linhas e libera as demais em "mostrar todas". No celular, a tabela rola para os lados dentro da própria caixa, sem arrastar a página inteira.

## Limitações da simulação

- O resultado é bruto: não desconta imposto de renda, IOF, tarifas nem custos de corretagem.
- Não corrige a inflação. O saldo final é nominal e compra menos do que o mesmo valor compraria hoje.
- A taxa é constante durante todo o prazo, o que raramente acontece em produtos reais.
- O aporte é sempre mensal, de valor fixo, depositado ao fim do mês.
- Não há saques, nem mudança de valor no meio do caminho.

Por isso, trate o número como uma estimativa de ordem de grandeza. Antes de qualquer decisão, confira as condições no contrato, no site da instituição e nas informações do Banco Central. O que você faz com o resultado é de sua responsabilidade, e nada nesta página é recomendação de investimento ou de crédito.
