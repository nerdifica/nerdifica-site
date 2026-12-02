---
title: Guia do jogo da velha
description: Regras, como jogar no Nerdifica, quantas partidas existem, estratégias e o algoritmo minimax explicado de forma simples.
draft_review: true # REVISAR: rascunho escrito por agente (F0.6); revisar texto e números antes de publicar
faq:
  - question: Dá para jogar contra o computador?
    answer: Ainda não. Esta versão é para duas pessoas revezando o mesmo dispositivo, com X começando. Um modo contra o computador está nos planos.
  - question: Quem começa tem vantagem?
    answer: Sim, uma pequena. O primeiro jogador tem mais caminhos para a vitória, mas com jogadas corretas do segundo jogador a partida termina empatada.
  - question: É possível ganhar sempre no jogo da velha?
    answer: Não. Com os dois jogadores sem errar, o resultado é empate. Só se vence quando o adversário comete um erro, como deixar de bloquear uma linha.
  - question: Qual a melhor primeira jogada?
    answer: O centro ou um canto. O centro participa de 4 linhas de vitória, cada canto de 3 e cada lado de apenas 2. Começar por um lado costuma ser a pior escolha.
  - question: O jogo guarda placar ou dados pessoais?
    answer: Não. A partida roda no seu navegador, sem cadastro, e o tabuleiro é zerado ao reiniciar ou recarregar a página.
---

## O que é o jogo da velha

O jogo da velha, também chamado de "X e O" em muitos lugares, é um dos jogos de tabuleiro mais simples que existem. Dois jogadores disputam em uma grade 3×3, com 9 casas. Uma partida leva poucos minutos, não exige cadastro e funciona bem para treinar raciocínio lógico, ocupar uma espera ou ensinar a ideia de planejar jogadas à frente.

## Como jogar aqui

O jogo é para duas pessoas no mesmo dispositivo:

1. O X começa. O indicador "Vez de" mostra quem joga.
2. Toque ou clique em uma casa vazia para marcar o símbolo do jogador da vez.
3. Os jogadores se alternam até que alguém forme uma linha, coluna ou diagonal de três símbolos iguais.
4. A linha vencedora é destacada e a mensagem mostra o vencedor. Se as nove casas forem preenchidas sem vencedor, o resultado é empate.
5. Use **Reiniciar** para começar outra partida.

Casas ocupadas ficam desabilitadas e, depois que alguém vence, o tabuleiro trava até o reinício.

## As regras em detalhe

Existem oito combinações vencedoras: três linhas, três colunas e duas diagonais. A cada jogada, o programa verifica se alguma delas está completa com o mesmo símbolo. Se não, e se ainda houver casa livre, o jogo segue; se o tabuleiro está cheio, é empate. Como as jogadas se alternam, o X sempre faz as jogadas 1, 3, 5, 7 e 9, e o O as jogadas 2, 4, 6 e 8, de modo que só o X pode vencer na nona jogada.

## Algoritmo e matemática do jogo

O espaço de possibilidades é pequeno. Considerando todas as sequências de jogadas que terminam em vitória ou empate, existem 255.168 partidas distintas: 131.184 vencidas pelo X, 77.904 pelo O e 46.080 empates. O número de posições diferentes que podem aparecer no tabuleiro é de 5.478.

Por ser tão pequeno, o jogo é resolvido por completo. O método clássico é o **minimax**: o programa avalia cada jogada possível, supõe que o adversário sempre responde da melhor forma e escolhe a jogada com o melhor resultado garantido (vitória, empate ou derrota). Aplicado ao jogo da velha, o minimax mostra que o resultado, com jogo perfeito dos dois lados, é empate. É por isso que ninguém consegue "ganhar sempre".

## Estratégias que funcionam

- **Quem começa:** prefira o centro ou um canto. O centro participa de 4 linhas vencedoras, cada canto de 3 e cada lado de 2.
- **Quem responde:** se o primeiro jogador abrir no centro, responda em um canto. Se abrir em um canto, o centro é a resposta segura.
- **Bloqueie sempre:** quando o adversário tiver duas marcas alinhadas e a terceira casa livre, jogue nela.
- **Crie duas ameaças ao mesmo tempo:** a "forquilha" é a jogada que cria duas linhas de duas marcas ao mesmo tempo. O adversário só consegue bloquear uma, e você vence na outra.

Como o resultado com jogo perfeito é empate, vencer depende de o outro jogador errar. Se o seu adversário bloqueia tudo, aceite o empate como um bom resultado.

## Limitações

Esta versão não tem modo contra o computador, placar acumulado, nem jogo online entre dispositivos diferentes. O tabuleiro é sempre 3×3 e a partida começa sempre com o X. O jogo é para o público geral e não coleta dados pessoais.

## Para ir além

Leia o artigo [Como jogar jogo da velha e vencer sempre](/pt-br/jogos/blog/como-jogar-jogo-da-velha), veja a [lista de artigos de jogos](/pt-br/jogos/blog) e as outras opções do [nicho Jogos](/pt-br/jogos).
