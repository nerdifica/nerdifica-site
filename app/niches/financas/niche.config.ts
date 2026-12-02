import type { NicheConfig } from '~/types/niche'

export default {
  id: 'financas',
  icon: 'i-heroicons-banknotes',
  slug: {
    'pt-br': 'financas',
    es: 'finanzas',
    en: 'finance',
  },
  name: {
    'pt-br': 'Finanças',
    es: 'Finanzas',
    en: 'Finance',
  },
  description: {
    'pt-br': 'Ferramentas e artigos sobre finanças pessoais e matemática financeira.',
    es: 'Herramientas y artículos sobre finanzas personales y matemática financiera.',
    en: 'Tools and articles about personal finance and financial math.',
  },
  notice: {
    'pt-br':
      'Conteúdo educativo: nada aqui é recomendação de investimento, de crédito ou de qualquer produto financeiro. Os números são simulações feitas com os dados informados; confira taxas, prazos e impostos nas fontes oficiais (Banco Central do Brasil, Receita Federal e a própria instituição financeira) antes de decidir.',
    es: 'Contenido educativo: nada aquí es una recomendación de inversión, de crédito ni de ningún producto financiero. Las cifras son simulaciones con los datos informados; confirma tasas, plazos e impuestos en las fuentes oficiales (Banco Central de Brasil, Receita Federal y la propia entidad financiera) antes de decidir.',
    en: 'Educational content: nothing here is investment, credit or any other financial product advice. Figures are simulations based on the data you enter; check rates, terms and taxes with official sources (Central Bank of Brazil, Receita Federal and the financial institution itself) before deciding.',
  },
} satisfies NicheConfig