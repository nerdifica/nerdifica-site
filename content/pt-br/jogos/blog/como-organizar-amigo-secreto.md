---
title: 'Amigo secreto: como organizar, regras e um sorteio sem furos'
description: Do valor do presente ao sorteio com casais separados, veja como organizar um amigo secreto presencial ou a distância e entenda a conta que mostra por que o papelzinho dá errado.
niche: jogos
keywords:
  - amigo secreto
  - como organizar amigo secreto
  - sorteio amigo secreto
  - amigo secreto online
  - amigo oculto
  - regras do amigo secreto
faq:
  - question: Qual a chance de alguém tirar o próprio nome no papelzinho?
    answer: Com 10 pessoas, a chance de pelo menos uma tirar o próprio nome é de cerca de 63,2%. A conta usa os desarranjos, as ordens em que ninguém fica no lugar de origem: são 1.334.961 entre 3.628.800 ordens possíveis, ou 36,8%. Os 63,2% restantes são as ordens com ao menos um nome próprio tirado.
  - question: Amigo secreto e amigo oculto são a mesma coisa?
    answer: Na prática, sim. São dois nomes para a mesma brincadeira, em que cada participante sorteia uma pessoa do grupo e dá um presente a ela sem revelar quem é, até o dia da troca. O uso de um ou de outro varia de grupo para grupo, e este texto não afirma que um nome seja mais antigo ou mais correto que o outro.
  - question: Como fazer amigo secreto com quem está longe?
    answer: Combine o valor, a data e o endereço de entrega, sorteie com um link individual para cada pessoa e peça que todos confiram o código do sorteio. Para a revelação, marquem uma chamada de vídeo ou um dia em que todos abrem os pacotes ao mesmo tempo, mesmo que os presentes cheguem pelo correio.
  - question: Dá para impedir que casais se tirem sem estragar o sorteio?
    answer: Dá, desde que haja pessoas suficientes. Com quatro pessoas em dois casais restam só quatro combinações possíveis, mas o sorteio continua justo, porque cada uma delas tem a mesma chance. O problema aparece quando as restrições deixam alguém sem opção; nesse caso é preciso afrouxar alguma regra.
publishedAt: '2026-12-11'
updatedAt: '2026-12-11'
author: nerdifica
sources:
  - title: OEIS — A000166, número de desarranjos (permutações sem ponto fixo)
    url: https://oeis.org/A000166
  - title: Sattolo, S. — An algorithm to generate a random cyclic permutation (Information Processing Letters 22(6), 1986)
    url: https://doi.org/10.1016/0020-0190(86)90073-6
  - title: Knuth, D. — The Art of Computer Programming, vol. 2, seção 3.4.2, Algoritmo P (embaralhamento)
    url: https://www-cs-faculty.stanford.edu/~knuth/taocp.html
  - title: Lei 5.768/1971 (compilada) — sorteios com prêmio exigem autorização
    url: https://www.planalto.gov.br/ccivil_03/leis/l5768compilado.htm
---

O amigo secreto cabe em qualquer confraternização: família, turma da escola, time de trabalho, grupo de amigos que só se vê em dezembro. A regra é simples, mas a organização costuma dar mais trabalho do que o presente em si. Alguém tira o próprio nome, o casal se sorteia, a pessoa que faltou no dia não sabe quem tirou. Neste texto você vê como planejar a brincadeira, por que o sorteio no papel falha com mais frequência do que parece e como resolver casais, irmãos e grupos a distância. Se preferir pular para a prática, o [sorteador de nomes, números e amigo secreto](/pt-br/jogos/tool/sorteador-amigo-secreto) faz o sorteio e gera um link para cada pessoa.

## O que é e como se chama

Cada participante sorteia o nome de uma pessoa do grupo e passa a ser o "amigo secreto" dela: compra um presente e o entrega no dia combinado, sem revelar de quem veio, ou revelando só no final. Em muitos lugares a brincadeira também se chama **amigo oculto**. Não há consenso documentado sobre a origem do costume nem sobre qual nome veio primeiro, então vale tratar os dois como sinônimos e usar o que o seu grupo já usa.

## Antes do sorteio: o que combinar

Quase todo problema de amigo secreto nasce de coisas que ninguém combinou antes. Resolva estas quatro e a brincadeira anda sozinha:

1. **Lista de participantes.** Quem entra? Convide todo mundo antes de sortear, porque quem entra depois obriga a refazer tudo.
2. **Valor do presente.** Um teto claro evita o constrangimento de presentes muito desiguais. Pode ser um valor único ("até R$ 80") ou uma faixa.
3. **Data e lugar da troca.** Presencial, no almoço de Natal? Em outro dia, para quem trabalha? Defina também o que acontece com quem faltar.
4. **Formato.** Presencial, com papéis dobrados, ou a distância, com links. Cada formato pede cuidados diferentes, descritos mais abaixo.

Uma sugestão que ajuda muito: peça que cada pessoa mande, em uma mensagem separada, três ideias de presente. Quem tirou alguém que mal conhece agradece.

## Por que o papelzinho falha

O método clássico é escrever os nomes em papéis, dobrar, misturar numa sacola e cada um tirar um. A falha é conhecida: alguém tira o próprio nome. Aí a pessoa devolve o papel, a sacola é remexida, e o sorteio recomeça diante de todos, o que denuncia quem estava envolvido.

Quanto isso acontece? A matemática dá uma resposta que surpreende. Uma troca em que ninguém recebe o próprio nome se chama **desarranjo**. Os números vêm de uma recorrência simples: D(n) = n × D(n−1) + (−1)ⁿ. Conferidos com a sequência A000166 do OEIS:

| Pessoas | Ordens possíveis | Desarranjos | Chance de ninguém tirar o próprio nome |
|---|---|---|---|
| 3 | 6 | 2 | 33,3% |
| 4 | 24 | 9 | 37,5% |
| 5 | 120 | 44 | 36,7% |
| 6 | 720 | 265 | 36,8% |
| 10 | 3.628.800 | 1.334.961 | 36,8% |

A chance estabiliza perto de 1/e, cerca de 36,8%, qualquer que seja o tamanho do grupo. Dito ao contrário: com 10 pessoas, em aproximadamente **63,2%** das vezes pelo menos um participante tira o próprio nome. Num grupo de 20 ou de 100 o cenário é igual. Em outras palavras, o papelzinho dá certo de primeira em menos de quatro tentativas a cada dez, e é por isso que o grupo se acostuma a refazer.

Refazer só os papéis problemáticos também não resolve. Se quem tirou o próprio nome troca com o vizinho, a distribuição deixa de ser igual para todos e alguns pares ficam mais prováveis que outros. Para manter o sorteio justo é preciso descartar a rodada inteira e começar de novo, e é exatamente o que uma ferramenta faz sem custo: sorteia, confere, descarta e repete, até sair uma combinação válida.

## Casais, irmãos e outras restrições

É comum querer separar casais, irmãos ou colegas que já se presenteiam o ano todo. Cada restrição reduz o número de combinações possíveis, e vale entender até onde dá para ir.

Veja o exemplo de quatro pessoas em dois casais, A–B e C–D. Ninguém pode tirar a si mesmo nem o parceiro. Então A e B só podem tirar C ou D, e C e D só podem tirar A ou B. Restam 2 × 2 = **4 combinações possíveis**, e o sorteio justo escolhe uma delas com a mesma chance. Funciona, mas o grupo é pequeno: com poucas combinações, as pessoas conseguem deduzir muita coisa uma das outras.

Existem casos sem solução. Se, num grupo de quatro, três pessoas só puderem tirar a mesma quarta pessoa, ninguém consegue tirar mais de uma, e o sorteio é impossível. A regra prática: antes de sortear, confira se cada pessoa tem pelo menos uma opção e se, no conjunto, as opções cobrem todo mundo. Quando não cobrem, afrouxe uma restrição em vez de forçar o resultado.

## Roda única: a revelação em sequência

Há uma variante em que o grupo forma uma **roda**: A dá para B, B dá para C, e assim por diante até o último dar para A. Numa roda única ninguém tira alguém que também o tirou, então não existe a situação de "troca de presentes entre dois". Com n pessoas existem (n−1)! rodas diferentes: 3! = 6 com quatro pessoas e 9! = 362.880 com dez.

O bom é que a roda dá uma brincadeira de revelação diferente: cada pessoa descobre quem lhe deu presente na ordem da roda, uma de cada vez, o que rende uma rodada de palpites. O método que sorteia só rodas, sem nenhuma outra combinação, é o algoritmo de Sattolo (1986), e ele dá a mesma chance a cada roda possível.

## Grupos a distância

Quando o grupo está espalhado por cidades, o papelzinho some do cenário e entra o link. Alguns cuidados fazem diferença:

- **Um link por pessoa.** Cada um abre o próprio e vê só quem tirou. Evite mandar a lista de todos os links para o grupo.
- **Código do sorteio.** Se o organizador sortear de novo, os links antigos deixam de valer. O código curto que aparece em cada link permite conferir se todos estão no mesmo sorteio.
- **Prazo de entrega.** Presentes pelo correio levam dias. Marque uma data limite de envio, com folga, e combine o dia da revelação.
- **Quem organiza.** O organizador é quem recebe os links. Se o grupo quer o máximo de sigilo, peça a alguém de fora da brincadeira que faça esse papel.
- **Revelação.** Uma chamada de vídeo com os pacotes na mão tem mais graça do que cada um abrir sozinho.

## Etiqueta de presentes

Alguns hábitos tornam a troca mais agradável para todos:

1. Respeite o valor combinado, para cima e para baixo.
2. Leve o presente embrulhado, com o nome de quem recebe, e sem assinatura se a revelação for no fim.
3. Guarde dicas e palpites para a hora da brincadeira; entregar a identidade antes tira a graça.
4. Se tirou alguém que você não conhece, pergunte aos amigos em comum, em vez de dar um presente genérico.
5. Mantenha a brincadeira entre conhecidos. Sorteio com prêmio feito por empresa exige autorização prévia, e o [guia do sorteador](/pt-br/jogos/tool/sorteador-amigo-secreto) explica o limite de uso.

## Pronto para sortear

Com lista, valor, data e formato definidos, o sorteio leva um minuto. Abra o [sorteador de amigo secreto](/pt-br/jogos/tool/sorteador-amigo-secreto), digite os nomes, marque as restrições e envie o link de cada pessoa. Se a confraternização tiver tempo sobrando, outras brincadeiras simples entram bem na programação, como a partida de [jogo da velha](/pt-br/jogos/blog/como-jogar-jogo-da-velha) para os mais novos enquanto os adultos conversam.
