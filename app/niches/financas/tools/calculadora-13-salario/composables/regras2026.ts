/**
 * Único lugar com tabelas, datas e fontes de 2026 da calculadora de 13º salário.
 * Para 2027, troque os valores aqui (e a data de referência das fontes).
 */

export interface FaixaInss {
  /** Limite superior da faixa (salário de contribuição, R$). */
  ate: number
  aliquota: number
}

export interface FaixaIrrf {
  /** Limite superior da faixa (base de cálculo, R$). Infinity na última. */
  ate: number
  aliquota: number
  parcelaADeduzir: number
}

export interface FonteRegra {
  titulo: string
  url: string
  /** Data de referência da fonte (YYYY-MM-DD). */
  dataReferencia: string
}

export interface Regras13 {
  ano: number
  salarioMinimo: number
  inss: { faixas: FaixaInss[]; teto: number; contribuicaoMaxima: number }
  irrf: {
    faixas: FaixaIrrf[]
    deducaoPorDependente: number
    descontoSimplificado: number
    /** Aplica o desconto simplificado (quando maior que as deduções legais) ao 13º. */
    aplicarSimplificadoNo13: boolean
  }
  reducaoLei15270: {
    /** Até este 13º bruto, redução = min(IR da tabela, reducaoMaxima). */
    limiteIsencao: number
    reducaoMaxima: number
    /** Acima de limiteIsencao e até limiteFinal: constante − coeficiente × bruto. */
    limiteFinal: number
    constante: number
    coeficiente: number
  }
  fgtsAliquota: number
  /** Meses com 15 dias ou mais trabalhados contam como 1/12. */
  diasMinimosParaMes: number
  datas: {
    inicioJanelaPrimeira: string
    prazoPrimeira: string
    prazoLegalSegunda: string
    padraoSegunda: string
    minSegunda: string
    maxSegunda: string
  }
  fontes: {
    inss: FonteRegra
    salarioMinimo: FonteRegra
    irrf: FonteRegra
    reducao: FonteRegra
    exemploReceita: FonteRegra
    lei4090: FonteRegra
    lei4749: FonteRegra
    decreto10854: FonteRegra
    lei8134: FonteRegra
    mte: FonteRegra
  }
}

export const REGRAS_2026: Regras13 = {
  ano: 2026,
  salarioMinimo: 1621,
  inss: {
    faixas: [
      { ate: 1621.0, aliquota: 0.075 },
      { ate: 2902.84, aliquota: 0.09 },
      { ate: 4354.27, aliquota: 0.12 },
      { ate: 8475.55, aliquota: 0.14 }
    ],
    teto: 8475.55,
    contribuicaoMaxima: 988.09
  },
  irrf: {
    faixas: [
      { ate: 2428.8, aliquota: 0, parcelaADeduzir: 0 },
      { ate: 2826.65, aliquota: 0.075, parcelaADeduzir: 182.16 },
      { ate: 3751.05, aliquota: 0.15, parcelaADeduzir: 394.16 },
      { ate: 4664.68, aliquota: 0.225, parcelaADeduzir: 675.49 },
      { ate: Infinity, aliquota: 0.275, parcelaADeduzir: 908.73 }
    ],
    deducaoPorDependente: 189.59,
    descontoSimplificado: 607.2,
    aplicarSimplificadoNo13: true
  },
  reducaoLei15270: {
    limiteIsencao: 5000,
    reducaoMaxima: 312.89,
    limiteFinal: 7350,
    constante: 978.62,
    coeficiente: 0.133145
  },
  fgtsAliquota: 0.08,
  diasMinimosParaMes: 15,
  datas: {
    inicioJanelaPrimeira: '2026-02-01',
    prazoPrimeira: '2026-11-30',
    prazoLegalSegunda: '2026-12-20',
    padraoSegunda: '2026-12-18',
    minSegunda: '2026-12-01',
    maxSegunda: '2026-12-31'
  },
  fontes: {
    inss: {
      titulo:
        'INSS: tabela de contribuição mensal (Portaria Interministerial MPS/MF nº 13, de 09/01/2026, Anexo II)',
      url: 'https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal',
      dataReferencia: '2026-01-12'
    },
    salarioMinimo: {
      titulo: 'Decreto nº 12.797/2025: salário mínimo de 2026',
      url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12797.htm',
      dataReferencia: '2025-12-31'
    },
    irrf: {
      titulo: 'Receita Federal: tabela mensal do IRRF 2026 (Lei 15.191/2025)',
      url: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026',
      dataReferencia: '2026-01-01'
    },
    reducao: {
      titulo: 'Lei 15.270/2025: redução do imposto de renda (art. 3º-A da Lei 9.250/1995)',
      url: 'https://planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15270.htm',
      dataReferencia: '2025-11-26'
    },
    exemploReceita: {
      titulo: 'Receita Federal orienta fontes pagadoras sobre o cálculo da redução do IR a partir de 2026',
      url: 'https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2025/dezembro/receita-federal-orienta-fontes-pagadoras-e-contribuintes-a-calcular-a-reducao-do-imposto-de-renda-a-partir-de-1o-de-janeiro-de-2026',
      dataReferencia: '2025-12-11'
    },
    lei4090: {
      titulo: 'Lei 4.090/1962: gratificação de Natal (13º salário)',
      url: 'https://www.planalto.gov.br/ccivil_03/leis/l4090.htm',
      dataReferencia: '1962-07-13'
    },
    lei4749: {
      titulo: 'Lei 4.749/1965: pagamento da gratificação de Natal',
      url: 'https://www.planalto.gov.br/ccivil_03/leis/l4749.htm',
      dataReferencia: '1965-08-12'
    },
    decreto10854: {
      titulo: 'Decreto 10.854/2021, arts. 76 a 82: regulamento do 13º salário',
      url: 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/decreto/d10854.htm',
      dataReferencia: '2021-11-10'
    },
    lei8134: {
      titulo: 'Lei 8.134/1990, art. 16: tributação do 13º na fonte',
      url: 'https://www.planalto.gov.br/ccivil_03/leis/l8134.htm',
      dataReferencia: '1990-12-27'
    },
    mte: {
      titulo: 'Ministério do Trabalho e Emprego: 13º salário, direito, regras e prazos de pagamento',
      url: 'https://www.gov.br/trabalho-e-emprego/pt-br/noticias-e-conteudo/2025/novembro/decimo-terceiro-salario-entenda-o-direito-regras-e-prazos-de-pagamento',
      dataReferencia: '2025-11-19'
    }
  }
}
