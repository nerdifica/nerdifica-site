import type { ToolConfig } from '~/types/niche'

export default {
  id: 'validador-cnpj',
  nicheId: 'tech',
  slug: {
    'pt-br': 'validador-cnpj',
    es: 'validador-cnpj',
    en: 'cnpj-validator',
  },
  name: {
    'pt-br': 'Validador de CNPJ numérico e alfanumérico',
    es: 'Validador de CNPJ numérico y alfanumérico',
    en: 'Numeric and alphanumeric CNPJ validator',
  },
  description: {
    'pt-br':
      'Confira os dígitos verificadores de um CNPJ, numérico ou com letras, e veja o cálculo passo a passo, direto no navegador.',
    es: 'Comprueba los dígitos verificadores de un CNPJ, numérico o con letras, y consulta el cálculo paso a paso, en el navegador.',
    en: 'Check the check digits of a CNPJ, numeric or with letters, and see the calculation step by step, in your browser.',
  },
  keywords: {
    'pt-br': ['validador de cnpj', 'cnpj alfanumérico', 'validar cnpj com letras', 'dígito verificador cnpj'],
    es: ['validador de cnpj', 'cnpj alfanumerico', 'digito verificador cnpj'],
    en: ['cnpj validator', 'alphanumeric cnpj', 'cnpj check digit'],
  },
  notice: {
    'pt-br':
      'Confere só o formato e os dígitos verificadores, no seu navegador. Não consulta a Receita Federal nem diz se a empresa existe ou está ativa.',
    es: 'Comprueba solo el formato y los dígitos verificadores, en tu navegador. No consulta a la Receita Federal ni indica si la empresa existe o está activa.',
    en: 'Checks only the format and check digits, in your browser. It does not query the Brazilian Federal Revenue or tell whether the company exists or is active.',
  },
  faq: [
    {
      question: {
        'pt-br': 'Posso digitar o CNPJ com letras minúsculas?',
        es: '¿Puedo escribir el CNPJ con letras minúsculas?',
        en: 'Can I type the CNPJ in lowercase?',
      },
      answer: {
        'pt-br': 'Pode. A ferramenta passa tudo para maiúsculas e ignora pontos, barra, traço e espaços.',
        es: 'Sí. La herramienta pasa todo a mayúsculas e ignora puntos, barra, guion y espacios.',
        en: 'Yes. The tool converts everything to uppercase and ignores dots, slash, dash and spaces.',
      },
    },
    {
      question: {
        'pt-br': 'O que significa "dígitos verificadores corretos"?',
        es: '¿Qué significa «dígitos verificadores correctos»?',
        en: 'What does "correct check digits" mean?',
      },
      answer: {
        'pt-br': 'Que os dois últimos algarismos batem com o cálculo feito sobre os doze primeiros caracteres. Isso não indica se a empresa existe.',
        es: 'Que las dos últimas cifras coinciden con el cálculo sobre los doce primeros caracteres. No indica si la empresa existe.',
        en: 'That the last two digits match the calculation over the first twelve characters. It does not show whether the company exists.',
      },
    },
  ],
  component: () => import('./ValidadorCnpj.vue'),
} satisfies ToolConfig
