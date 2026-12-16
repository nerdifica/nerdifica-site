import type { ToolConfig } from '~/types/niche'

export default {
  id: 'simulador-price-sac',
  nicheId: 'financas',
  slug: {
    'pt-br': 'simulador-price-sac',
    es: 'simulador-price-sac',
    en: 'price-sac-loan-simulator',
  },
  name: {
    'pt-br': 'Simulador de Financiamento: Price x SAC',
    es: 'Simulador de Préstamo: Price x SAC',
    en: 'Loan Simulator: Price vs SAC',
  },
  description: {
    'pt-br': 'Compare Price e SAC com o mesmo valor, taxa e prazo: primeira e última parcela, total de juros, mês em que a parcela do SAC fica menor, gráfico do saldo e tabela.',
    es: 'Compara los sistemas Price y SAC con el mismo valor, tasa y plazo: cuotas, intereses totales, gráfico del saldo y tabla.',
    en: 'Compare the Price and SAC amortization systems with the same amount, rate and term: payments, total interest, balance chart and table.',
  },
  keywords: {
    'pt-br': ['simulador de financiamento', 'price ou sac', 'tabela price', 'sistema de amortização constante', 'diferença entre sac e price'],
    es: ['simulador de préstamo', 'sistema price', 'sistema sac'],
    en: ['loan simulator', 'price vs sac', 'amortization schedule'],
  },
  notice: {
    'pt-br':
      'Conteúdo educativo: nada aqui é recomendação de investimento, de crédito ou de qualquer produto financeiro. Os números são simulações feitas com os dados informados. A parcela real de um contrato inclui seguros, tarifas e eventual correção, e por isso costuma ser diferente. Confira as condições nas fontes oficiais (Banco Central do Brasil) e na proposta da instituição financeira antes de decidir.',
    es: 'Contenido educativo: nada aquí es una recomendación de inversión, de crédito ni de ningún producto financiero. Las cifras son simulaciones con los datos informados. La cuota real de un contrato incluye seguros, tarifas y posible corrección, por lo que suele ser distinta. Confirma las condiciones en las fuentes oficiales (Banco Central de Brasil) y en la propuesta de la entidad antes de decidir.',
    en: 'Educational content: nothing here is investment, credit or any other financial product advice. Figures are simulations based on the data you enter. A real contract payment includes insurance, fees and possible indexation, so it usually differs. Check the terms with official sources (Central Bank of Brazil) and the lender’s proposal before deciding.',
  },
  faq: [
    {
      question: {
        'pt-br': 'Qual a diferença entre Price e SAC?',
        es: '¿Cuál es la diferencia entre Price y SAC?',
        en: 'What is the difference between Price and SAC?',
      },
      answer: {
        'pt-br': 'Na Price a parcela é fixa; no SAC a amortização é fixa e a parcela começa maior e diminui a cada mês.',
        es: 'En Price la cuota es fija; en SAC la amortización es fija y la cuota empieza mayor y baja cada mes.',
        en: 'In Price the payment is fixed; in SAC the amortization is fixed and the payment starts higher and falls every month.',
      },
    },
  ],
  component: () => import('./SimuladorPriceSac.vue'),
} satisfies ToolConfig
