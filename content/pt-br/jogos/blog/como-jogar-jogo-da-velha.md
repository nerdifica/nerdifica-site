---
title: 'Jogo da velha: regras, estratégia e por que a partida perfeita empata'
description: Entenda as regras do jogo da velha, de onde ele vem, as melhores aberturas, como montar e evitar um garfo e como um computador joga sem perder.
niche: jogos
keywords:
  - jogo da velha
  - como jogar jogo da velha
  - estratégia jogo da velha
  - garfo jogo da velha
  - minimax jogo da velha
faq:
  - question: Quem começa tem vantagem?
    answer: Um pouco. Quem abre a partida pode fazer até cinco marcas contra quatro do oponente e tem mais caminhos para armar ameaças. Mas a vantagem é só prática. Se o segundo jogador responder certo a cada lance, o resultado continua sendo empate.
  - question: Quantas partidas diferentes podem acontecer?
    answer: Contando cada ordem de lances até a vitória ou o tabuleiro cheio, são 255.168 partidas possíveis. O primeiro jogador vence em 131.184 delas, o segundo em 77.904 e 46.080 terminam empatadas. Os números parecem grandes, mas são pequenos para um computador.
  - question: Por que o jogo se chama jogo da velha?
    answer: Não há uma origem comprovada para o nome. A explicação mais repetida liga o passatempo a senhoras que se distraíam com ele, mas trata-se de tradição oral. Em outros países o jogo recebe nomes ligados às marcas X e O ou à ideia de três em linha.
  - question: Existe alguma jogada que garante a vitória?
    answer: Não contra alguém atento. O que existe são armadilhas que funcionam quando o oponente comete um deslize, como responder a uma abertura de canto com uma lateral. Contra quem defende bem, o melhor resultado que qualquer lado pode garantir é o empate.
publishedAt: '2026-07-24'
updatedAt: '2026-12-09'
author: nerdifica
---

O jogo da velha cabe num guardanapo e se aprende em um minuto, mas esconde ideias interessantes de lógica e até de computação. Este artigo explica as regras, conta um pouco da história, mostra por que duas pessoas sem erros sempre empatam e apresenta as jogadas que fazem diferença quando o adversário vacila.

## As regras básicas

A partida acontece numa grade de três linhas por três colunas. Um jogador usa o X, o outro usa o O, e eles se alternam marcando uma casa vazia por vez. Ninguém pode marcar uma casa já ocupada nem passar a vez. Vence quem formar primeiro três marcas iguais em sequência: numa linha horizontal, numa coluna ou numa das duas diagonais. Ao todo são oito trincas possíveis. Se as nove casas forem preenchidas sem nenhuma trinca, a partida é empate, que muita gente chama de "deu velha".

Como os lances se alternam, quem começa faz no máximo cinco marcas e o oponente no máximo quatro. Por isso, uma vitória na última casa livre só pode ser de quem abriu a partida.

## Uma notação simples para as casas

Para descrever jogadas sem desenhar o tabuleiro, vamos numerar as casas de 1 a 9, da esquerda para a direita e de cima para baixo, como num teclado de telefone:

- linha de cima: casas 1, 2 e 3;
- linha do meio: casas 4, 5 e 6;
- linha de baixo: casas 7, 8 e 9.

Assim, a casa 5 é o centro; as casas 1, 3, 7 e 9 são os cantos; e as casas 2, 4, 6 e 8 são as laterais (o meio de cada borda). As oito trincas vencedoras ficam: 1-2-3, 4-5-6, 7-8-9, 1-4-7, 2-5-8, 3-6-9, 1-5-9 e 3-5-7.

## Um pouco de história

Jogos de alinhar três peças são muito antigos e aparecem, com regras parecidas, em várias culturas. Algumas versões antigas usavam apenas três peças para cada lado, que eram movidas pelo tabuleiro depois de colocadas, em vez de novas marcas a cada rodada. A forma com lápis e papel, que conhecemos hoje, se popularizou porque não exige nenhum material especial.

O nome muda de país para país. No Brasil ficou "jogo da velha"; em outros lugares o jogo é chamado pelas próprias letras X e O ou por expressões que significam "três em linha". O jogo também tem um lugar curioso na história da computação: por ter poucas posições, foi um dos primeiros jogos programados em computadores, ainda nos primórdios das máquinas eletrônicas, quando pesquisadores queriam mostrar que uma máquina podia seguir regras e responder a um humano.

## Por que a partida perfeita termina empatada

O jogo é pequeno o bastante para ser analisado por completo. Quando todas as continuações são examinadas, chega-se a uma conclusão firme: nenhum dos lados consegue forçar a vitória se o outro não errar.

A ideia por trás disso é que o segundo jogador sempre tem uma resposta segura. Se a abertura for no centro, responder num canto basta para não perder. Se a abertura for num canto, o centro é a resposta segura. Se a abertura for numa lateral, o centro também resolve. Depois disso, o defensor só precisa bloquear cada ameaça direta e evitar entregar uma posição em que o oponente ameace duas trincas ao mesmo tempo. Do outro lado, quem começa também consegue sempre se defender. Com os dois lados fazendo isso, a partida acaba sem vencedor.

Isso não deixa o jogo sem graça. Na prática, a disputa é sobre quem percebe primeiro uma armadilha e quem se distrai.

## Aberturas: centro, canto ou lateral

**Centro (casa 5).** É a casa que participa de mais trincas: quatro (duas diagonais, a linha do meio e a coluna do meio). Abrir no centro é a escolha mais segura. Se o oponente responder numa lateral, ele já está em apuros. Exemplo: X em 5, O em 2. O X joga em 1, ameaçando 1-5-9. O O é obrigado a ocupar a 9. Agora o X marca a 7 e passa a ameaçar duas trincas: 1-4-7 (falta a 4) e 3-5-7 (falta a 3). O O só bloqueia uma delas.

**Canto (casas 1, 3, 7 ou 9).** Cada canto participa de três trincas. A abertura de canto é a que mais provoca erros, porque a única resposta realmente segura é o centro. Exemplo de erro: X em 1, O em 9 (canto oposto). O X joga em 3, ameaçando 1-2-3; o O bloqueia na 2; o X marca a 7 e ameaça 1-4-7 e 3-5-7 ao mesmo tempo. Fim de jogo.

**Lateral (casas 2, 4, 6 ou 8).** Cada lateral participa de apenas duas trincas, então é a abertura mais fraca. Não perde por si só, mas dá ao oponente mais liberdade. Quem responde pode ficar com o centro e jogar com tranquilidade.

## O garfo: duas ameaças de uma vez

O lance decisivo da maioria das vitórias é o garfo: uma marca que cria duas trincas incompletas ao mesmo tempo, cada uma faltando só uma casa. Como o oponente só marca uma casa por vez, ele fecha uma das ameaças e você completa a outra. Os exemplos das aberturas acima terminam todos assim.

Para **montar** um garfo, procure uma casa vazia que esteja em duas trincas nas quais você já tem uma marca e o oponente não tem nenhuma. Os cantos costumam ser as melhores casas para isso, porque cruzam três trincas. Muitas vezes o garfo é preparado com um lance que obriga o oponente a bloquear num lugar inútil para ele, como no exemplo da abertura de canto.

Para **evitar** um garfo, há duas saídas. A primeira é ocupar você mesmo a casa onde o garfo aconteceria. A segunda é criar uma ameaça própria que obrigue o oponente a responder, desde que a casa onde ele bloquear não lhe entregue o garfo. Veja um caso clássico: X em 1, O em 5, X em 9. Se o O jogar num canto (3 ou 7), o X fica com o outro canto livre e monta o garfo. O caminho certo é o O marcar uma lateral, por exemplo a 2. Isso ameaça 2-5-8, o X é obrigado a ocupar a 8, e a partida segue para o empate.

## Erros comuns

- **Esquecer de bloquear.** Antes de cada lance, confira se o oponente tem duas marcas numa trinca com a terceira casa livre. Bloquear vem antes de qualquer plano.
- **Não olhar a própria vitória.** O contrário também acontece: o jogador está tão concentrado em defender que não percebe que pode fechar uma trinca naquele lance.
- **Responder a um canto com outro canto ou com lateral.** Contra abertura de canto, a resposta que não perde é o centro.
- **Jogar canto na hora errada.** Na posição X em 1, O em 5 e X em 9, um canto para o O perde; uma lateral empata.
- **Conferir só linhas e colunas.** As diagonais são as trincas mais esquecidas, e quase todo garfo passa por uma delas.

## Como um computador joga sem perder

Um programa pode jogar o jogo da velha sem nunca perder usando uma ideia chamada **minimax**. Em linguagem simples, funciona assim: diante de uma posição, o programa imagina cada lance possível, depois cada resposta possível do oponente, depois cada resposta a essa resposta, e assim por diante, até o fim da partida. Cada final recebe uma nota: vitória do programa vale mais, empate vale o meio e derrota vale menos.

Depois, as notas sobem pela árvore de possibilidades. Nos lances do programa, ele escolhe a opção de nota mais alta. Nos lances do oponente, o programa supõe que o adversário escolherá a nota mais baixa, isto é, a melhor resposta contra ele. O nome vem daí: maximizar a própria nota supondo que o outro lado vai minimizá-la. O lance escolhido no topo é aquele com o melhor resultado garantido, mesmo contra um adversário perfeito.

No jogo da velha isso é fácil porque existem só 5.478 posições diferentes que podem aparecer no tabuleiro. Um computador comum examina todas elas num piscar de olhos. Aplicado à posição inicial, o minimax confirma o que vimos: o valor do jogo é empate. Programas também costumam aproveitar as simetrias da grade (girar ou espelhar o tabuleiro não muda a posição) para cortar ainda mais o trabalho.

## Variações conhecidas

- **Tabuleiros maiores.** Em grades de 4×4 ou maiores, pode-se exigir quatro ou cinco marcas em sequência. Em grades bem grandes com cinco em linha, o jogo fica muito mais estratégico e o primeiro jogador ganha força.
- **Três peças que se movem.** Cada jogador coloca só três peças e, depois, passa a deslocá-las para casas vizinhas vazias até alguém alinhar as três. Isso acaba com o empate por tabuleiro cheio.
- **Versão ao contrário.** Quem completa uma trinca perde. Parece simples, mas exige pensar em como forçar o outro a fechar uma linha.
- **Jogo da velha ao quadrado.** O tabuleiro tem nove grades pequenas organizadas numa grade maior. A casa em que você joga dentro de uma grade pequena define em qual grade pequena o oponente terá de jogar em seguida. Vencer uma grade pequena conta como marcar a casa correspondente na grade grande, e ganha quem alinhar três grades pequenas.
- **Versão em três dimensões.** Várias camadas empilhadas, com trincas valendo também entre camadas. No cubo 3×3×3 o primeiro jogador vence com facilidade, por isso costuma-se usar cubos maiores.

## Coloque em prática

Para treinar as aberturas e os garfos descritos aqui, chame alguém e jogue no nosso [jogo da velha online](/pt-br/jogos/tool/jogo-da-velha), no mesmo celular ou computador, revezando a vez. Tente repetir os exemplos lance a lance com a notação de 1 a 9 e depois inverta os papéis para sentir o jogo pelo lado de quem defende.
