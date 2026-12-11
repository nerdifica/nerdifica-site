---
title: Como usar o sorteador de nomes, números, times e amigo secreto
description: Passo a passo dos quatro modos do sorteador, do formato das listas ao envio dos links do amigo secreto, com o que o organizador consegue ver, como o sorteio é feito e os limites de uso.
sources:
  - title: Lei 5.768/1971 (compilada), art. 1º e §4º — distribuição gratuita de prêmios
    url: https://www.planalto.gov.br/ccivil_03/leis/l5768compilado.htm
  - title: gov.br — Obter autorização para atividades de distribuição gratuita de prêmios (Secretaria de Prêmios e Apostas, Ministério da Fazenda)
    url: https://www.gov.br/pt-br/servicos/obter-autorizacao-para-atividades-de-distribuicao-gratuita-de-premios-a-titulo-de-propaganda-ou-de-captacao-de-poupanca-popular
  - title: Decreto-Lei 3.688/1941 (Lei das Contravenções Penais), art. 51
    url: https://www.planalto.gov.br/ccivil_03/decreto-lei/del3688.htm
  - title: MDN — Crypto.getRandomValues()
    url: https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues
  - title: Lemire, D. — Fast Random Integer Generation in an Interval (ACM TOMACS 29(1), 2019)
    url: https://arxiv.org/abs/1805.10941
  - title: RFC 3986, seção 3.5 — o fragmento da URL não é enviado ao servidor
    url: https://www.rfc-editor.org/rfc/rfc3986#section-3.5
faq:
  - question: O organizador consegue ver quem tirou quem?
    answer: Na tela, não. A tela do organizador mostra só os nomes, o código do sorteio e um link por pessoa. Mas o organizador é quem recebe os links, e o par de cada pessoa está dentro do próprio link. Quem abrir o link de outra pessoa, ou decodificar a lista copiada com "Copiar todos os links", consegue ler os pares. Se o grupo não quer depender dessa confiança, escolha como organizador alguém que não participa do sorteio.
  - question: O que acontece se eu sortear de novo?
    answer: Cada sorteio gera um código de quatro caracteres e um conjunto novo de links. Os links do sorteio anterior continuam abrindo, mas mostram um código diferente. Por isso, avise o grupo do código do sorteio que vale e peça que cada pessoa confira o código na tela de revelação.
  - question: Posso usar o sorteador para sortear um prêmio da minha loja?
    answer: Não. A ferramenta é para sorteios informais entre pessoas que se conhecem. Sorteio com prêmio feito por empresa para promover marca ou produto tem regras próprias e depende de autorização prévia, como explicado na seção de uso permitido desta página.
  - question: Os nomes ficam salvos em algum lugar?
    answer: Não. Os nomes ficam apenas na memória da aba aberta e somem quando você fecha ou recarrega a página. O Nerdifica não grava nada no servidor nem no armazenamento do navegador. Por isso o aviso na tela do amigo secreto pede para não fechar a página antes de enviar todos os links.
  - question: Por que o link abre uma tela sem o endereço com os dados?
    answer: Ao abrir o link, a página lê o par, guarda na memória e apaga o trecho depois do # da barra de endereço. Isso evita que o par fique no histórico do navegador. O link original continua na conversa onde você o recebeu, então não o encaminhe a ninguém.
updatedAt: '2026-12-11'
---

O sorteador do Nerdifica reúne quatro tarefas que costumam aparecer juntas nas festas de fim de ano e nas brincadeiras de grupo: sortear nomes de uma lista, sortear números, dividir pessoas em times e organizar um amigo secreto com um link para cada participante. Esta página explica cada modo, o que aparece na tela e quais são os limites da ferramenta. Quem quer ideias de como organizar a troca de presentes encontra o passo a passo no artigo indicado no fim.

## Escolha o modo

No alto da ferramenta há uma escolha com quatro opções: **Nomes**, **Números**, **Times** e **Amigo secreto**. O modo padrão é Nomes. Dá para trocar pelas setas do teclado, e cada modo tem o seu próprio botão de sorteio. Nada é sorteado enquanto você não clica: o sorteio é um evento, não um cálculo que se refaz a cada letra digitada.

## Sortear nomes de uma lista

Cole ou digite um nome por linha. Se preferir uma linha só, separe por vírgula ou ponto e vírgula: "Ana, Bruno, Carla". A ferramenta ignora linhas vazias, tira espaços das pontas e junta espaços repetidos. Cada item pode ter até 60 caracteres, e a lista aceita até 1.000 nomes. O contador abaixo do campo mostra quantos nomes foram lidos.

Depois escolha **quantos sortear**. O número vai de 1 até o total de nomes. A opção **Remover nomes repetidos** vem marcada: "Ana" e "ana" contam como o mesmo nome, e acentos também são ignorados na comparação. Se você a desmarcar, os repetidos continuam na lista e ganham chances extras, e a ferramenta avisa quantos são. Marcando **Mostrar a lista inteira embaralhada**, o resultado passa a ser a ordem completa, útil para definir quem apresenta primeiro ou a ordem de uma fila.

O resultado traz a lista numerada, a data e a hora do sorteio e o total de nomes de onde saiu. O botão "Copiar resultado" leva tudo isso para a área de transferência, para você colar numa conversa como registro.

## Sortear números

Informe o início do intervalo ("De"), o fim ("Até") e quantos números quer. Os limites vão de −1.000.000.000 a 1.000.000.000, e dá para pedir até 1.000 números de uma vez. Sem a opção **Permitir repetição**, nenhum número sai duas vezes, então não dá para pedir mais números do que o tamanho do intervalo: de 1 a 10 só existem 10 números, e a ferramenta mostra esse limite quando você passa dele. Com repetição, cada número é sorteado de forma independente, como numa sequência de lançamentos de dado.

A opção **Mostrar em ordem crescente** só muda a exibição. Os números aparecem formatados no padrão brasileiro, com ponto nos milhares.

## Dividir em times

Digite a lista de pessoas (de 2 a 500) e escolha como dividir: por **número de times** ou por **pessoas por time**. Nesse modo nomes repetidos não são aceitos, porque dois "Ana" no mesmo time seriam confusos. Diferencie com uma inicial, como "Ana S." e "Ana P.".

A lista é embaralhada e distribuída em rodízio, uma pessoa para cada time por vez. Por isso os times têm sempre o mesmo tamanho ou diferem em apenas uma pessoa: 23 pessoas em 4 times dão três times de 6 e um de 5. O sorteio é só aleatório; a ferramenta não equilibra por nível, posição ou idade.

## Amigo secreto, passo a passo

1. **Participantes.** Digite de 3 a 100 nomes, um por linha, com até 40 caracteres. Nomes repetidos não são aceitos.
2. **Restrições (opcional).** Abra o bloco "Restrições" para impedir que certas pessoas se tirem, como casais ou irmãos. Cada restrição liga duas pessoas e vale nos dois sentidos, a não ser que você desmarque essa opção. Se as restrições tornarem o sorteio impossível, a ferramenta diz qual é o problema, por exemplo quando alguém fica sem ninguém para tirar.
3. **Roda única.** Marcando essa opção, todos formam uma única sequência fechada: cada um entrega para o próximo, e o último para o primeiro. Assim ninguém tira alguém que também o tirou.
4. **Evento, valor e data.** Campos opcionais. O que você preencher aparece para cada participante na tela de revelação.
5. **Sortear.** A ferramenta gera um **código do sorteio** de quatro caracteres e um link por pessoa.
6. **Enviar.** Para cada nome, use "Copiar link" ou, em aparelhos que oferecem o recurso, "Compartilhar". A caixa "Enviado" ao lado de cada nome serve só para você acompanhar quem já recebeu e não fica salva.

A tela do organizador nunca mostra quem tirou quem. Mostra só o código, os nomes e os botões dos links. Não feche a página antes de enviar todos os links, porque nada fica guardado e o sorteio teria de ser refeito.

### O que a pessoa vê ao abrir o link

A pessoa vê "Olá, Fulana!", o evento, o valor e a data, se existirem, e o código do sorteio. O nome que ela tirou só aparece depois do clique em "Mostrar quem eu tirei", e um segundo clique o esconde. Se o link tiver sido cortado ou alterado, aparece uma mensagem pedindo que o organizador envie de novo.

## Privacidade e o que o organizador pode ver

- O servidor do Nerdifica **não recebe os nomes nem os pares**. O sorteio acontece no navegador, e o par viaja dentro do trecho do link depois do `#`, que o navegador não envia ao servidor (RFC 3986, seção 3.5).
- O organizador não vê os pares na tela, mas **pode** vê-los se abrir o link de outra pessoa ou decodificar a lista copiada. Não há como impedir isso sem um servidor ou um acordo entre os participantes.
- Quem receber o link de outra pessoa, por encaminhamento ou celular emprestado, vê o par dela.
- O link fica no histórico da conversa em que foi enviado.

O link usa uma codificação, não uma cifra: todos os links de um mesmo sorteio têm exatamente o mesmo tamanho, para que o comprimento não denuncie o tamanho do nome sorteado, mas a proteção real é enviar cada link só para a pessoa certa.

## Como o sorteio é feito

Toda escolha usa o gerador de números aleatórios de segurança do navegador (`crypto.getRandomValues`), nunca a função comum de sorteio das linguagens. Para transformar um número aleatório em uma escolha entre N opções sem favorecer ninguém, descarta-se a faixa que sobraria da divisão, um cuidado descrito por Lemire (2019). Para embaralhar, usa-se o método de Fisher–Yates, que dá a mesma chance a cada ordem possível. No amigo secreto, a ferramenta sorteia uma ordem inteira e descarta as que quebram alguma regra, até achar uma válida; assim, todas as combinações permitidas têm a mesma chance. Na roda única o embaralhamento é de Sattolo, que só produz sequências fechadas.

## Limitações e uso permitido

A ferramenta é de uso pessoal e informal, entre pessoas que se conhecem. Não registra o sorteio em nenhum lugar e não serve como prova perante terceiros.

Sorteio feito por empresa para promover marca ou produto, com prêmio, depende de autorização prévia da Secretaria de Prêmios e Apostas do Ministério da Fazenda (Lei 5.768/1971, art. 1º) e, pela lei, acompanha os resultados da Loteria Federal (art. 1º, §4º), então não pode ser feito com um sorteador on-line. Rifa com venda de números, sem autorização, se enquadra como loteria não autorizada (Decreto-Lei 3.688/1941, art. 51). Este texto não é consultoria jurídica: em caso de dúvida, procure orientação jurídica ou o serviço da Secretaria no gov.br, indicado nas fontes desta página.

Para planejar valor, data e etiqueta da troca de presentes, leia o artigo [Amigo secreto: como organizar, regras e um sorteio sem furos](/pt-br/jogos/blog/como-organizar-amigo-secreto).
