---
title: Como usar o gerador de dados fictícios, opção por opção
description: Passo a passo da tela do gerador de dados fictícios do Nerdifica, com a escolha de campos e quantidade, o botão Copiar tudo, o formato de cada coluna e os limites da ferramenta.
faq:
  - question: Por que não consigo desmarcar o último campo?
    answer: A tabela precisa de pelo menos uma coluna para existir. Quando sobra só um campo marcado, a caixa dele fica bloqueada. Marque outro campo primeiro e, depois, desmarque o que não quiser mais.
  - question: Digitei 50 na quantidade e vieram só 10 linhas. Por quê?
    answer: O campo aceita valores de 1 a 10 e ajusta automaticamente o que estiver fora dessa faixa. Para ter mais linhas, gere uma vez, copie, gere de novo e cole abaixo na sua planilha.
  - question: Mudei os campos marcados e a tabela ficou com células vazias. O que houve?
    answer: As linhas mostradas são as da última geração. Se você marca um campo depois de gerar, a coluna aparece, mas sem valores. Clique em Gerar outra vez para preencher todas as colunas.
  - question: A cópia leva o cabeçalho junto?
    answer: Sim. A primeira linha copiada traz os nomes das colunas marcadas, como CPF e Telefone. Se a sua planilha ou o seu script não precisa dela, apague essa linha depois de colar.
  - question: A ferramenta funciona sem internet?
    answer: Depois que a página carrega, a geração acontece no próprio navegador e não depende de chamadas ao servidor. Mesmo assim, recarregar a página exige conexão, e os registros somem quando ela é recarregada.
updatedAt: '2026-12-09'
---

Esta página explica a tela do gerador, do primeiro clique até a hora de colar os registros na sua planilha ou no seu teste. Para entender por que usar dados fictícios em QA e quais casos de teste valem a pena, leia o artigo sobre [massa de testes e casos de borda](/pt-br/gerador-de-dados/blog/como-gerar-dados-ficticios-para-testes).

## O que aparece quando a página abre

A ferramenta já carrega com uma tabela pronta: cinco linhas com as colunas CPF e Telefone. É só um ponto de partida. Você pode copiar essas linhas como estão ou ajustar as opções e gerar de novo.

A tela tem duas partes. Em cima ficam os controles: as caixas de **Campos**, o campo **Quantidade** e o botão **Gerar**. Embaixo fica a área **Resultado**, com a tabela e o link **Copiar tudo** no canto direito.

## Passo a passo

1. **Escolha os campos.** Marque as caixas das colunas que o seu teste precisa. As opções são CPF, Telefone e Nome, em qualquer combinação.
2. **Defina a quantidade.** Digite um número de 1 a 10 ou use as setas do próprio campo.
3. **Clique em Gerar.** A tabela é substituída por registros novos, sorteados na hora.
4. **Clique em Copiar tudo.** O conteúdo da tabela vai para a área de transferência, pronto para colar.

Gerar outra vez não guarda o resultado anterior: cada clique troca a tabela inteira. Se quiser juntar vários lotes, copie e cole cada um antes de gerar o próximo.

## As opções em detalhe

### Campos

Cada caixa marcada vira uma coluna, na ordem fixa CPF, Telefone, Nome. A ordem das colunas não muda conforme a sequência em que você marca as caixas.

Pelo menos um campo precisa ficar marcado. Quando só resta um, a caixa dele fica bloqueada até você marcar outro. Isso evita uma tabela sem colunas.

Marcar ou desmarcar uma caixa muda as colunas visíveis na hora, mas não sorteia valores novos. Ao acrescentar uma coluna depois de gerar, ela aparece vazia até o próximo clique em **Gerar**.

### Quantidade

O campo aceita números inteiros de 1 a 10. Valores acima de 10 viram 10, e zero, negativo ou campo apagado viram 1. A quantidade só tem efeito quando você clica em **Gerar**.

### Gerar

O botão monta uma tabela nova com a quantidade e os campos marcados naquele momento. Não há semente nem opção para repetir uma geração anterior: cada clique produz valores diferentes. Se o seu teste precisa sempre dos mesmos registros, copie um lote e guarde em um arquivo do seu projeto.

## Copiar e levar para outro lugar

A única forma de exportação é o link **Copiar tudo**. Não existe download de arquivo, nem botão de cópia por linha ou por célula. Depois do clique, o link mostra "Copiado!" por um instante para confirmar.

O texto copiado segue este formato:

- a primeira linha é o cabeçalho, com os nomes das colunas marcadas;
- cada registro ocupa uma linha;
- as colunas são separadas por tabulação.

Esse formato cola direto em planilhas, que distribuem os valores em células separadas. Em um editor de texto, os registros aparecem como colunas alinhadas por tabulação, fáceis de transformar em CSV trocando a tabulação por vírgula. Se preferir copiar só uma parte, selecione as células da tabela com o mouse e use o atalho de cópia do sistema.

Em alguns navegadores, a cópia exige que a página esteja em conexão segura e que o site tenha permissão de acesso à área de transferência. Se nada for colado, use a seleção manual.

## Formato de cada coluna

- **CPF:** sempre com máscara, no padrão 000.000.000-00. Os dois últimos algarismos são calculados a partir dos nove anteriores, e bases com todos os algarismos iguais são descartadas. Se o seu teste precisa do número sem pontuação, remova pontos e traço depois de colar.
- **Telefone:** celular no padrão (DDD) 9XXXX-XXXX. O DDD sai de uma lista de códigos de área brasileiros em uso e o número sempre começa com 9.
- **Nome:** um prenome e um sobrenome, como "Natália Ribeiro", tirados de listas curtas de nomes comuns no Brasil. Alguns têm acento, o que ajuda a conferir a gravação de caracteres especiais.

## Limitações

- No máximo 10 registros por geração.
- Apenas três campos. Não há e-mail, endereço, data de nascimento, CNPJ ou outros documentos.
- As listas de nomes são pequenas, então combinações repetidas aparecem com frequência em lotes maiores.
- Os registros não ficam salvos. Recarregar ou fechar a página descarta a tabela.
- A ferramenta só gera valores; ela não confere números digitados por você.

## Antes de colar os dados em outro lugar

Os registros são fictícios e servem para testar software em desenvolvimento, QA e homologação. Um número sorteado pode coincidir por acaso com o de alguém, então não use os dados em cadastros, documentos ou serviços reais, nem para se passar por outra pessoa. O aviso no topo da ferramenta resume as regras, e os [Termos de Uso](/pt-br/termos) trazem os detalhes.
