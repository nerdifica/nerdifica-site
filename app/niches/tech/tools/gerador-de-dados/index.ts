import type { ToolConfig } from '~/types/niche'

export default {
  id: 'gerador-dados',
  nicheId: 'tech',
  slug: {
    'pt-br': 'gerador-de-dados',
    es: 'generador-de-datos',
    en: 'data-generator',
  },
  name: {
    'pt-br': 'Gerador de dados fictícios para testes',
    es: 'Generador de Datos',
    en: 'Data Generator',
  },
  description: {
    'pt-br':
      'Gere registros fictícios de pessoa física (CPF, telefone, nome) ou jurídica (CNPJ numérico ou alfanumérico, razão social) para testes de software, QA e homologação.',
    es: 'Genera registros ficticios de persona física (CPF, teléfono, nombre) o jurídica (CNPJ numérico o alfanumérico, razón social) para pruebas de software, QA y entornos de homologación.',
    en: 'Generate fictitious records for individuals (CPF, phone, name) or companies (numeric or alphanumeric CNPJ, company name) for software testing, QA and staging environments.',
  },
  keywords: {
    'pt-br': [
      'gerador de cpf para testes',
      'dados fictícios para QA',
      'massa de testes',
      'gerador de telefone para testes',
      'gerador de nomes para testes',
      'gerador de cnpj para testes',
    ],
    es: [
      'generador de cpf para pruebas',
      'datos ficticios para QA',
      'datos de prueba',
      'generador de telefono para pruebas',
      'generador de cnpj para pruebas',
    ],
    en: ['cpf generator for testing', 'test data generator', 'QA test data', 'mock phone number generator', 'cnpj generator for testing'],
  },
  notice: {
    'pt-br':
      'Dados fictícios, gerados aleatoriamente, para uso em testes de software (QA, desenvolvimento e homologação). Não use em cadastros, documentos ou serviços reais nem para se passar por outra pessoa ou empresa: isso pode configurar crime (Código Penal, arts. 171 e 307).',
    es: 'Datos ficticios, generados aleatoriamente, para pruebas de software (QA, desarrollo y homologación). No los uses en registros, documentos o servicios reales ni para hacerte pasar por otra persona o empresa: puede constituir delito (Código Penal brasileño, arts. 171 y 307).',
    en: 'Fictitious, randomly generated data for software testing (QA, development and staging). Do not use it in real sign-ups, documents or services, or to impersonate a person or company: this may be a crime (Brazilian Penal Code, arts. 171 and 307).',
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
          'Sim. Em cada tipo de pessoa, marque as colunas que quiser (CPF, telefone e nome na física; CNPJ, telefone, razão social e nome fantasia na jurídica) — pelo menos uma precisa ficar selecionada.',
        es: 'Sí. En cada tipo de persona, marca las columnas que quieras (CPF, teléfono y nombre en la física; CNPJ, teléfono, razón social y nombre de fantasía en la jurídica) — al menos una debe quedar seleccionada.',
        en: 'Yes. For each type of person, check the columns you want (CPF, phone and name for individuals; CNPJ, phone, company name and trade name for companies) — at least one must stay selected.',
      },
    },
  ],
  component: () => import('./GeradorDeDados.vue'),
} satisfies ToolConfig