import type { ToolConfig } from '~/types/niche'

// REVISAR: textos de descrição, keywords, aviso e FAQ reescritos por agente (F0.7) para posicionar
// a ferramenta como massa de testes/QA. Rascunho: precisa de revisão humana antes de ir ao ar.
export default {
  id: 'gerador-dados',
  nicheId: 'gerador-de-dados',
  slug: {
    'pt-br': 'gerador-de-dados',
    es: 'generador-de-datos',
    en: 'data-generator',
  },
  name: {
    'pt-br': 'Gerador de Dados',
    es: 'Generador de Datos',
    en: 'Data Generator',
  },
  description: {
    'pt-br':
      'Gere registros fictícios (CPF, telefone, nome) para testes de software, QA e ambientes de homologação.',
    es: 'Genera registros ficticios (CPF, teléfono, nombre) para pruebas de software, QA y entornos de homologación.',
    en: 'Generate fictitious records (CPF, phone, name) for software testing, QA and staging environments.',
  },
  keywords: {
    'pt-br': [
      'gerador de cpf para testes',
      'dados fictícios para QA',
      'massa de testes',
      'gerador de telefone para testes',
      'gerador de nomes para testes',
    ],
    es: [
      'generador de cpf para pruebas',
      'datos ficticios para QA',
      'datos de prueba',
      'generador de telefono para pruebas',
    ],
    en: ['cpf generator for testing', 'test data generator', 'QA test data', 'mock phone number generator'],
  },
  notice: {
    'pt-br':
      'Dados fictícios, gerados aleatoriamente, para uso em testes de software (QA, desenvolvimento e homologação). Não use em cadastros, documentos ou serviços reais nem para se passar por outra pessoa: isso pode configurar crime (Código Penal, arts. 171 e 307).',
    es: 'Datos ficticios, generados aleatoriamente, para pruebas de software (QA, desarrollo y homologación). No los uses en registros, documentos o servicios reales ni para hacerte pasar por otra persona: puede constituir delito (Código Penal brasileño, arts. 171 y 307).',
    en: 'Fictitious, randomly generated data for software testing (QA, development and staging). Do not use it in real sign-ups, documents or services, or to impersonate someone: this may be a crime (Brazilian Penal Code, arts. 171 and 307).',
  },
  faq: [
    {
      question: {
        'pt-br': 'Os CPFs gerados são reais?',
        es: '¿Los CPF generados son reales?',
        en: 'Are the generated CPFs real?',
      },
      answer: {
        'pt-br':
          'Não. Os números são gerados aleatoriamente e seguem o cálculo dos dígitos verificadores do CPF, para que você possa testar a validação do seu próprio sistema. Por serem aleatórios, um número pode coincidir com o de uma pessoa real; por isso servem apenas como massa de testes de software e não devem ser usados em cadastros ou documentos reais.',
        es: 'No. Los números se generan aleatoriamente y siguen el cálculo de los dígitos verificadores del CPF, para que puedas probar la validación de tu propio sistema. Al ser aleatorios, un número puede coincidir con el de una persona real; por eso sirven solo como datos de prueba de software y no deben usarse en registros o documentos reales.',
        en: 'No. The numbers are randomly generated and follow the CPF check-digit calculation so you can test your own system\'s validation. Because they are random, a number may coincide with a real person\'s; they are meant only as software test data and must not be used in real sign-ups or documents.',
      },
    },
    {
      question: {
        'pt-br': 'Posso escolher só alguns dos campos?',
        es: '¿Puedo elegir solo algunos de los campos?',
        en: 'Can I choose only some of the fields?',
      },
      answer: {
        'pt-br':
          'Sim. Marque os campos que quiser (CPF, telefone, nome) antes de gerar — pelo menos um precisa ficar selecionado.',
        es: 'Sí. Marca los campos que quieras (CPF, teléfono, nombre) antes de generar — al menos uno debe quedar seleccionado.',
        en: 'Yes. Check the fields you want (CPF, phone, name) before generating — at least one must stay selected.',
      },
    },
  ],
  component: () => import('./GeradorDeDados.vue'),
} satisfies ToolConfig