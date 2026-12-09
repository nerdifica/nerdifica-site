---
title: 'Dados fictícios em testes de software: massa de testes e casos de borda'
description: Por que evitar dados de pessoas reais em QA, como montar uma massa de testes, como funciona o dígito verificador do CPF e quais casos de teste cobrir em formulários.
niche: gerador-de-dados
keywords:
  - dados fictícios para testes
  - massa de testes
  - testar formulários
  - casos de teste de cadastro
  - dígito verificador do CPF
faq:
  - question: Qual a diferença entre dado fictício e dado anonimizado?
    answer: O dado fictício nasce sintético, sem nenhuma origem em pessoas. O anonimizado parte de um registro real e passa por técnicas que tentam impedir a identificação do titular. Para testes, o sintético costuma ser mais simples e mais seguro, porque não há nada a proteger nem risco de reidentificação.
  - question: Uma massa de testes precisa ter muitos registros?
    answer: Depende do objetivo. Para checar regras de um formulário, poucos registros bem escolhidos, cada um exercitando um caso, valem mais do que milhares de linhas parecidas. Volume grande só faz sentido em testes de desempenho, de paginação ou de importação em lote.
  - question: Um número de CPF com os dígitos verificadores corretos pertence a alguém?
    answer: Não necessariamente, mas pode pertencer. O cálculo só confere a coerência interna do número, sem consultar cadastro algum. Como existe cerca de um bilhão de combinações coerentes, um número sorteado pode coincidir por acaso com o de uma pessoa, e por isso deve ficar restrito ao ambiente de teste.
  - question: Devo testar também entradas que o sistema precisa recusar?
    answer: Sim, e com o mesmo cuidado dado às entradas aceitas. Um formulário que aceita tudo parece funcionar no caminho feliz e falha quando um usuário digita algo inesperado. Testes negativos, como um dígito trocado ou um campo vazio, mostram se as mensagens de erro aparecem e se nada inconsistente chega ao banco.
publishedAt: '2026-07-24'
updatedAt: '2026-12-09'
author: nerdifica
---

Todo sistema que recebe dados de pessoas precisa ser testado com algo parecido com dados de pessoas. Um formulário de cadastro, uma tela de checkout ou uma integração com outro serviço só mostram seus defeitos quando alguém os alimenta com nomes, documentos, telefones e datas. A pergunta é de onde vêm esses valores. Este artigo explica por que a resposta deve ser "de uma massa de testes fictícia", como montar essa massa e quais casos ela precisa cobrir.

## Por que não usar dados reais em testes

A tentação é grande: a base de produção já tem milhares de registros variados, e copiar uma parte dela para o ambiente de homologação parece economizar trabalho. O problema é que ambientes de teste costumam ser menos protegidos. Mais pessoas têm acesso, os registros aparecem em prints de chamados, logs ficam guardados por mais tempo e cópias de banco circulam entre máquinas. Cada uma dessas situações expõe informação de gente que nunca autorizou esse uso.

No Brasil, a Lei Geral de Proteção de Dados (Lei 13.709/2018) exige uma finalidade definida e uma base legal para tratar dados pessoais, e testar software raramente é o motivo pelo qual o titular entregou seus dados. Trabalhar com registros sintéticos elimina essa discussão: se nenhum dado pertence a alguém, não há o que vazar.

Há também uma vantagem técnica. Dados de produção são bagunçados de um jeito imprevisível, e você não controla quais casos estão ali. Uma massa fictícia é desenhada de propósito, então cada registro tem um motivo para existir.

## O que é uma massa de testes

Massa de testes é o conjunto de dados preparado para executar um plano de testes. Ela não é uma lista aleatória: cada linha deveria corresponder a um cenário que você quer observar. Em um cadastro, por exemplo, uma boa massa mistura registros que o sistema deve aceitar, registros que ele deve recusar e registros que ficam bem na fronteira entre um e outro.

Vale documentar a intenção de cada registro, nem que seja numa coluna extra da planilha: "nome com apóstrofo", "telefone sem DDD", "data no limite de idade". Quando um teste quebra meses depois, essa anotação poupa tempo de investigação. Também ajuda manter a massa versionada junto com o código dos testes, para que todo mundo trabalhe com a mesma referência.

## Como o dígito verificador do CPF funciona

O CPF tem onze algarismos. Os nove primeiros formam a base do número e os dois últimos são dígitos verificadores, calculados a partir dos anteriores por uma regra fixa de pesos e resto de divisão. A ideia é a mesma usada em códigos de barras e números de cartão: detectar erros de digitação. Se alguém troca um algarismo ou inverte dois vizinhos, o cálculo deixa de bater e o sistema percebe na hora, sem consultar nenhuma base externa.

Isso tem uma consequência importante para quem testa. O dígito verificador só garante coerência interna; ele não diz se o número foi emitido nem a quem pertence. Por isso um gerador de dados para QA consegue produzir números estruturalmente coerentes para exercitar a validação do seu código, e é por isso também que esses números precisam ficar no ambiente de teste: um sorteio pode coincidir com o documento de alguém de verdade. Outra regra que validadores costumam aplicar é recusar sequências de algarismos todos iguais, mesmo quando a conta fecharia.

## Casos de teste típicos para formulários

Com a massa em mãos, o trabalho é provocar o sistema. Estes são os casos que mais revelam defeitos em telas de cadastro:

- **Formato com e sem máscara.** O mesmo documento pode chegar como 000.000.000-00 ou só com os onze algarismos. Teste os dois, e veja o que acontece com espaços nas pontas e com texto colado de uma planilha.
- **Campos obrigatórios.** Envie o formulário com cada campo obrigatório vazio, um de cada vez, e confirme que a mensagem aponta o campo certo.
- **Limites de tamanho.** Experimente o menor e o maior comprimento aceito, e um caractere além do máximo. Nomes muito longos costumam quebrar layouts de comprovantes e e-mails.
- **Caracteres especiais em nomes.** Acentos, cedilha, til, apóstrofo e hífen aparecem em nomes brasileiros comuns, como em "D'Ávila" ou "Ana-Luíza". O sistema precisa gravar e exibir esses nomes sem cortar nem trocar letras.
- **Datas de nascimento nos extremos.** Teste quem faz aniversário hoje, quem completa a idade mínima amanhã, datas muito antigas, datas futuras e o 29 de fevereiro.
- **Telefones.** Fixo e celular, com e sem DDD, com e sem o nono dígito, e com parênteses ou traço.
- **E-mails.** Use domínios reservados para documentação, como example.com, example.org ou example.net. Eles foram separados justamente para exemplos, então nenhuma mensagem de teste vai parar na caixa de uma pessoa.
- **Entradas que devem ser recusadas.** Um documento com um algarismo alterado, letras no lugar de números e campos preenchidos só com espaços.

Repare que muitos desses casos não dependem de gerar volume, e sim de escolher bem o valor. Às vezes um único registro, montado à mão, encontra mais problemas do que uma tabela inteira de dados sorteados.

## Boas práticas para dados de teste

**Prefira dados determinísticos.** Quando a biblioteca ou ferramenta que você usa aceita uma semente, fixe esse valor nos testes automatizados. Assim a mesma execução produz sempre os mesmos registros, e uma falha pode ser reproduzida por qualquer pessoa da equipe. Sem semente, guarde a massa em um arquivo versionado.

**Separe os ambientes.** Desenvolvimento, homologação e produção devem ter bancos, credenciais e integrações próprias. Um registro fictício que escapa para produção polui relatórios, dispara notificações e pode confundir o atendimento.

**Não reaproveite massa de teste em produção.** Registros criados para testar nunca devem virar cadastro de verdade, nem como "conta de demonstração" esquecida. Se precisar de dados de exemplo no sistema real, crie-os com marcação clara e um processo de remoção.

**Limpe o que criou.** Testes que inserem registros devem apagá-los ao final, ou rodar em um banco descartável. Isso evita que um teste dependa do lixo deixado por outro.

**Deixe claro que é fictício.** Nomes e e-mails obviamente inventados, como os de domínio example.com, ajudam qualquer pessoa a reconhecer um registro de teste de relance.

## Uso responsável

Dados gerados para QA existem para verificar software. Eles não substituem documentos, não servem para abrir contas e não devem ser usados para se passar por outra pessoa, o que pode configurar crime. Se um registro de teste sair do ambiente para o qual foi criado, ele deixou de cumprir sua função.

Para montar rapidamente uma pequena massa com CPF, telefone e nome, use o [gerador de dados fictícios para testes](/pt-br/gerador-de-dados/tool/gerador-de-dados) do Nerdifica, que roda direto no navegador.
