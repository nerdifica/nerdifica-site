import type { ToolConfig } from '~/types/niche'

export default {
  id: 'calculadora-13-salario',
  nicheId: 'financas',
  slug: {
    'pt-br': 'calculadora-13-salario',
    es: 'calculadora-decimo-tercer-salario',
    en: 'thirteenth-salary-calculator',
  },
  name: {
    'pt-br': 'Calculadora de 13º salário 2026',
    es: 'Calculadora del 13.º salario 2026 (Brasil)',
    en: 'Brazilian 13th salary calculator 2026',
  },
  description: {
    'pt-br':
      'Simule as duas parcelas do seu 13º em 2026, com INSS, IR já com a redução da nova lei, valor líquido, FGTS e as datas de pagamento, tudo atualizado enquanto você digita.',
    es: 'Simula las dos cuotas del 13.º salario brasileño en 2026, con INSS, impuesto sobre la renta, valor neto, FGTS y fechas de pago.',
    en: 'Estimate both installments of the Brazilian 13th salary in 2026, with INSS, income tax, net amount, FGTS and payment dates.',
  },
  keywords: {
    'pt-br': [
      'calculadora de 13º',
      '13º salário 2026',
      'como calcular 13º',
      '2ª parcela do 13º',
      'desconto do 13º',
      '13º proporcional',
    ],
    es: ['calculadora decimo tercer salario', '13 salario brasil 2026'],
    en: ['13th salary calculator', 'brazil thirteenth salary 2026'],
  },
  notice: {
    'pt-br':
      'Simulação educativa: não substitui o holerite nem o cálculo da sua empresa, e nada aqui é recomendação de investimento ou de crédito. As tabelas de INSS e IR, os prazos e a redução de 2026 vêm de fontes oficiais (Receita Federal, INSS, Ministério do Trabalho e leis no Planalto), com data de referência indicada; diferenças de centavos podem ocorrer por arredondamento.',
    es: 'Simulación educativa: no sustituye la nómina ni el cálculo de tu empresa, y nada aquí es una recomendación de inversión o de crédito. Las tablas de INSS e impuesto sobre la renta, los plazos y la reducción de 2026 provienen de fuentes oficiales brasileñas, con fecha de referencia indicada.',
    en: 'Educational simulation: it does not replace your payslip or your employer’s calculation, and nothing here is investment or credit advice. INSS and income tax tables, deadlines and the 2026 reduction come from official Brazilian sources, with the reference date shown.',
  },
  faq: [
    {
      question: {
        'pt-br': 'A calculadora guarda o salário que eu digito?',
        es: '¿La calculadora guarda el salario que escribo?',
        en: 'Does the calculator store the salary I type?',
      },
      answer: {
        'pt-br':
          'Não. A conta roda inteira no seu navegador: os valores não são enviados para nenhum servidor nem ficam salvos. Ao fechar ou recarregar a página, os campos voltam ao início.',
        es: 'No. El cálculo se hace por completo en tu navegador: los valores no se envían a ningún servidor ni se guardan. Al cerrar o recargar la página, los campos vuelven al inicio.',
        en: 'No. The calculation runs entirely in your browser: values are not sent to any server or saved. Closing or reloading the page resets the fields.',
      },
    },
    {
      question: {
        'pt-br': 'Funciona no celular?',
        es: '¿Funciona en el celular?',
        en: 'Does it work on a phone?',
      },
      answer: {
        'pt-br':
          'Sim. No celular os campos, o resultado e os gráficos aparecem um embaixo do outro, o teclado numérico abre no campo de salário e cada gráfico tem uma tabela com os mesmos números para quem prefere ler.',
        es: 'Sí. En el celular los campos, el resultado y los gráficos aparecen uno debajo del otro, y cada gráfico tiene una tabla con los mismos números.',
        en: 'Yes. On a phone the fields, the result and the charts stack vertically, and each chart has a table with the same numbers.',
      },
    },
  ],
  component: () => import('./CalculadoraDecimoTerceiro.vue'),
} satisfies ToolConfig
