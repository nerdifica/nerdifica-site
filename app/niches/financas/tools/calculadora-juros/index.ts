import type { ToolConfig } from '~/types/niche'

export default {
  id: 'calculadora-juros',
  nicheId: 'financas',
  slug: {
    'pt-br': 'calculadora-juros',
    es: 'calculadora-interes',
    en: 'interest-calculator',
  },
  name: {
    'pt-br': 'Calculadora de Juros Compostos',
    es: 'Calculadora de Interés Compuesto',
    en: 'Compound Interest Calculator',
  },
  description: {
    'pt-br': 'Calcule juros compostos informando capital, taxa e tempo.',
    es: 'Calcula el interés compuesto informando capital, tasa y tiempo.',
    en: 'Calculate compound interest from principal, rate and time.',
  },
  keywords: {
    'pt-br': ['calculadora de juros', 'juros compostos', 'matemática financeira'],
    es: ['calculadora de interes', 'interes compuesto'],
    en: ['compound interest calculator', 'interest calculator'],
  },
  // REVISAR: aviso educativo fixo (F0.6), rascunho de agente; precisa de revisão humana.
  notice: {
    'pt-br':
      'Conteúdo educativo: nada aqui é recomendação de investimento, de crédito ou de qualquer produto financeiro. Os números são simulações feitas com os dados informados; confira taxas, prazos e impostos nas fontes oficiais (Banco Central do Brasil, Receita Federal e a própria instituição financeira) antes de decidir.',
    es: 'Contenido educativo: nada aquí es una recomendación de inversión, de crédito ni de ningún producto financiero. Las cifras son simulaciones con los datos informados; confirma tasas, plazos e impuestos en las fuentes oficiales (Banco Central de Brasil, Receita Federal y la propia entidad financiera) antes de decidir.',
    en: 'Educational content: nothing here is investment, credit or any other financial product advice. Figures are simulations based on the data you enter; check rates, terms and taxes with official sources (Central Bank of Brazil, Receita Federal and the financial institution itself) before deciding.',
  },
  faq: [
    {
      question: {
        'pt-br': 'Como funciona o cálculo?',
        es: '¿Cómo funciona el cálculo?',
        en: 'How does the calculation work?',
      },
      answer: {
        'pt-br': 'Aplicamos a fórmula M = C x (1 + i)^t sobre os valores informados.',
        es: 'Aplicamos la fórmula M = C x (1 + i)^t sobre los valores informados.',
        en: 'We apply the formula M = C x (1 + i)^t to the values provided.',
      },
    },
  ],
  component: () => import('./CalculadoraJuros.vue'),
} satisfies ToolConfig