import type { ToolConfig } from '~/types/niche'

export default {
  id: 'sorteador-amigo-secreto',
  nicheId: 'jogos',
  slug: {
    'pt-br': 'sorteador-amigo-secreto',
    es: 'sorteador-amigo-invisible',
    en: 'random-picker-secret-santa',
  },
  name: {
    'pt-br': 'Sorteador de nomes, números e amigo secreto',
    es: 'Sorteador de nombres, números y amigo invisible',
    en: 'Name and number picker and Secret Santa draw',
  },
  description: {
    'pt-br':
      'Sorteie nomes ou números, divida times e faça o amigo secreto com um link por pessoa, sem cadastro e sem enviar os nomes ao servidor.',
    es: 'Sortea nombres o números, divide equipos y haz el amigo invisible con un enlace por persona, sin registro y sin enviar los nombres a un servidor.',
    en: 'Pick names or numbers, split teams and run a Secret Santa draw with one link per person, with no sign-up and no names sent to a server.',
  },
  keywords: {
    'pt-br': [
      'sorteador de nomes',
      'sortear números',
      'sorteio de times',
      'amigo secreto online',
      'sorteio amigo secreto',
      'amigo oculto',
    ],
    es: ['sorteador de nombres', 'amigo invisible online'],
    en: ['random name picker', 'secret santa generator'],
  },
  notice: {
    'pt-br':
      'Para sorteios informais entre amigos, família, turma ou equipe. Sorteio promocional com prêmio, feito por empresa, depende de autorização do Ministério da Fazenda e não pode ser feito aqui.',
    es: 'Para sorteos informales entre amigos, familia o equipo. Un sorteo promocional con premio, hecho por una empresa, requiere autorización en Brasil y no puede hacerse aquí.',
    en: 'For informal draws among friends, family or a team. A prize promotion run by a company needs authorization in Brazil and cannot be done here.',
  },
  faq: [
    {
      question: {
        'pt-br': 'Os nomes que eu digito vão para algum servidor?',
        es: '¿Los nombres que escribo se envían a algún servidor?',
        en: 'Are the names I type sent to a server?',
      },
      answer: {
        'pt-br':
          'Não. O sorteio acontece no seu navegador. No amigo secreto, cada par viaja só dentro do link que você envia à pessoa.',
        es: 'No. El sorteo se hace en tu navegador. En el amigo invisible, cada par viaja solo dentro del enlace que envías a la persona.',
        en: 'No. The draw runs in your browser. In Secret Santa, each pairing travels only inside the link you send to that person.',
      },
    },
    {
      question: {
        'pt-br': 'Posso sortear de novo se alguém reclamar do resultado?',
        es: '¿Puedo sortear de nuevo si alguien se queja del resultado?',
        en: 'Can I draw again if someone objects to the result?',
      },
      answer: {
        'pt-br':
          'Pode, mas cada sorteio gera um código novo e os links anteriores deixam de valer. Avise o grupo do código novo.',
        es: 'Puedes, pero cada sorteo genera un código nuevo y los enlaces anteriores dejan de valer. Avisa al grupo del código nuevo.',
        en: 'Yes, but each draw creates a new code and the earlier links stop being valid. Tell the group the new code.',
      },
    },
  ],
  component: () => import('./SorteadorAmigoSecreto.vue'),
} satisfies ToolConfig
