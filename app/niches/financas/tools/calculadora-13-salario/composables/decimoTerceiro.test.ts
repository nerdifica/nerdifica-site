import { describe, expect, it } from 'vitest'
import {
  calcularDecimoTerceiro,
  calcularInss,
  calcularIrrfTabela,
  calcularReducaoIr,
  ErroEntrada13,
  mesesQueContam
} from './decimoTerceiro'

const avos = (iso: string) => mesesQueContam({ tipo: 'admissao', data: iso }).filter((m) => m.conta).length

describe('calcularDecimoTerceiro: casos numéricos da spec', () => {
  it('1. salário 3.000, 12 meses, 0 dep.', () => {
    const r = calcularDecimoTerceiro({ salario: 3000, periodo: { tipo: 'meses', meses: 12 }, dependentes: 0 })
    expect(r.avos).toBe(12)
    expect(r.bruto).toBe(3000)
    expect(r.primeiraParcela).toBe(1500)
    expect(r.inss).toBe(248.6)
    expect(r.baseIrrf).toBe(2392.8)
    expect(r.irrf).toBe(0)
    expect(r.segundaLiquida).toBe(1251.4)
    expect(r.totalLiquido).toBe(2751.4)
    expect(r.fgts).toBe(240)
  })

  it('2. salário 7.500, 12 meses, 2 dep.', () => {
    const r = calcularDecimoTerceiro({ salario: 7500, periodo: { tipo: 'meses', meses: 12 }, dependentes: 2 })
    expect(r.inss).toBe(851.51)
    expect(r.baseIrrf).toBe(6269.31)
    expect(r.irrfTabela).toBe(815.33)
    expect(r.reducaoIr).toBe(0)
    expect(r.irrf).toBe(815.33)
    expect(r.segundaLiquida).toBe(2083.16)
    expect(r.totalLiquido).toBe(5833.16)
    expect(r.fgts).toBe(600)
  })

  it('3. salário 2.000, admissão 10/05/2026', () => {
    const r = calcularDecimoTerceiro({
      salario: 2000,
      periodo: { tipo: 'admissao', data: '2026-05-10' },
      dependentes: 0
    })
    expect(r.avos).toBe(8)
    expect(r.bruto).toBe(1333.33)
    expect(r.primeiraParcela).toBe(583.33)
    expect(r.inss).toBe(100)
    expect(r.irrf).toBe(0)
    expect(r.segundaLiquida).toBe(650)
    expect(r.totalLiquido).toBe(1233.33)
  })

  it('4. mesmo caso com 1ª parcela informada de 666,67', () => {
    const r = calcularDecimoTerceiro({
      salario: 2000,
      periodo: { tipo: 'admissao', data: '2026-05-10' },
      dependentes: 0,
      primeiraParcelaRecebida: 666.67
    })
    expect(r.primeiraParcela).toBe(666.67)
    expect(r.segundaBruta).toBe(666.66)
    expect(r.segundaLiquida).toBe(566.66)
    expect(r.totalLiquido).toBe(1233.33)
  })

  it('5. salário 6.000, 12 meses, 0 dep. (redução parcial)', () => {
    const r = calcularDecimoTerceiro({ salario: 6000, periodo: { tipo: 'meses', meses: 12 }, dependentes: 0 })
    expect(r.inss).toBe(641.51)
    expect(r.baseIrrf).toBe(5358.49)
    expect(r.irrfTabela).toBe(564.85)
    expect(r.reducaoIr).toBe(179.75)
    expect(r.irrf).toBe(385.1)
    expect(r.segundaLiquida).toBe(1973.39)
    expect(r.totalLiquido).toBe(4973.39)
    expect(r.fgts).toBe(480)
  })

  it('6. salário 5.000, 12 meses, 0 dep. (IR zerado pela redução)', () => {
    const r = calcularDecimoTerceiro({ salario: 5000, periodo: { tipo: 'meses', meses: 12 }, dependentes: 0 })
    expect(r.inss).toBe(501.51)
    expect(r.baseIrrf).toBe(4392.8)
    expect(r.irrfTabela).toBe(312.89)
    expect(r.reducaoIr).toBe(312.89)
    expect(r.irrf).toBe(0)
    expect(r.totalLiquido).toBe(4498.49)
  })

  it('7. salário 5.200, 12 meses, 0 dep.', () => {
    const r = calcularDecimoTerceiro({ salario: 5200, periodo: { tipo: 'meses', meses: 12 }, dependentes: 0 })
    expect(r.inss).toBe(529.51)
    expect(r.baseIrrf).toBe(4592.8)
    expect(r.irrfTabela).toBe(357.89)
    expect(r.reducaoIr).toBe(286.27)
    expect(r.irrf).toBe(71.62)
    expect(r.totalLiquido).toBe(4598.87)
  })

  it('8. salário 10.000, 12 meses, 0 dep. (teto do INSS, sem redução)', () => {
    const r = calcularDecimoTerceiro({ salario: 10000, periodo: { tipo: 'meses', meses: 12 }, dependentes: 0 })
    expect(r.inss).toBe(988.09)
    expect(r.irrfTabela).toBe(1569.55)
    expect(r.reducaoIr).toBe(0)
    expect(r.irrf).toBe(1569.55)
    expect(r.totalLiquido).toBe(7442.36)
  })

  it('9. admissão 17/05/2026: maio conta (15 dias), 8 avos', () => {
    const meses = mesesQueContam({ tipo: 'admissao', data: '2026-05-17' })
    expect(meses[4]).toEqual({ mes: 4, conta: true, diasTrabalhados: 15 })
    expect(avos('2026-05-17')).toBe(8)
  })

  it('10. admissão 18/05/2026: maio não conta (14 dias), 7 avos', () => {
    const meses = mesesQueContam({ tipo: 'admissao', data: '2026-05-18' })
    expect(meses[4]).toEqual({ mes: 4, conta: false, diasTrabalhados: 14 })
    expect(avos('2026-05-18')).toBe(7)
  })

  it('11. admissão 15/02/2026: fevereiro não conta (14 dias), 10 avos', () => {
    const meses = mesesQueContam({ tipo: 'admissao', data: '2026-02-15' })
    expect(meses[1]).toEqual({ mes: 1, conta: false, diasTrabalhados: 14 })
    expect(avos('2026-02-15')).toBe(10)
  })

  it('12. admissão 18/12/2026: 0 avos, aviso e nenhum valor', () => {
    const r = calcularDecimoTerceiro({
      salario: 3000,
      periodo: { tipo: 'admissao', data: '2026-12-18' },
      dependentes: 0
    })
    expect(r.avos).toBe(0)
    expect(r.bruto).toBe(0)
    expect(r.totalLiquido).toBe(0)
    expect(r.segundaLiquida).toBe(0)
    expect(r.fgts).toBe(0)
    expect(r.avisos.join(' ')).toMatch(/sem 13º/i)
  })

  it('13. admissão 03/03/2025: 12 avos (ano completo)', () => {
    expect(avos('2025-03-03')).toBe(12)
    const r = calcularDecimoTerceiro({
      salario: 3000,
      periodo: { tipo: 'admissao', data: '2025-03-03' },
      dependentes: 0
    })
    expect(r.avos).toBe(12)
    expect(r.primeiraParcela).toBe(1500)
    expect(r.avisos.join(' ')).toMatch(/ano completo/i)
  })
})

describe('mesesQueContam: modo meses', () => {
  it('considera os últimos N meses até dezembro', () => {
    const meses = mesesQueContam({ tipo: 'meses', meses: 3 })
    expect(meses).toHaveLength(12)
    expect(meses.filter((m) => m.conta).map((m) => m.mes)).toEqual([9, 10, 11])
  })

  it('12 meses conta todos', () => {
    expect(mesesQueContam({ tipo: 'meses', meses: 12 }).every((m) => m.conta)).toBe(true)
  })

  it('meses fora de 1 a 12 ou não inteiro é erro', () => {
    expect(() => mesesQueContam({ tipo: 'meses', meses: 0 })).toThrow(ErroEntrada13)
    expect(() => mesesQueContam({ tipo: 'meses', meses: 13 })).toThrow(ErroEntrada13)
    expect(() => mesesQueContam({ tipo: 'meses', meses: 2.5 })).toThrow(ErroEntrada13)
  })

  it('data de admissão inválida é erro', () => {
    expect(() => mesesQueContam({ tipo: 'admissao', data: '2026-02-30' })).toThrow(ErroEntrada13)
    expect(() => mesesQueContam({ tipo: 'admissao', data: '' })).toThrow(ErroEntrada13)
  })
})

describe('1ª parcela calculada para quem entrou no ano', () => {
  it('modo meses com N < 12 usa N - 1 avos até novembro', () => {
    const r = calcularDecimoTerceiro({ salario: 2400, periodo: { tipo: 'meses', meses: 6 }, dependentes: 0 })
    expect(r.bruto).toBe(1200)
    // 2400 / 12 * 5 / 2
    expect(r.primeiraParcela).toBe(500)
  })

  it('mediaVariaveis soma-se ao salário', () => {
    const r = calcularDecimoTerceiro({
      salario: 2500,
      mediaVariaveis: 500,
      periodo: { tipo: 'meses', meses: 12 },
      dependentes: 0
    })
    expect(r.bruto).toBe(3000)
    expect(r.primeiraParcela).toBe(1500)
  })
})

describe('calcularInss', () => {
  it('é progressivo e limitado ao teto', () => {
    expect(calcularInss(1000)).toBe(75)
    expect(calcularInss(3000)).toBe(248.6)
    expect(calcularInss(8475.55)).toBe(988.09)
    expect(calcularInss(50000)).toBe(988.09)
    expect(calcularInss(0)).toBe(0)
  })
})

describe('calcularIrrfTabela', () => {
  it('aplica alíquota e parcela a deduzir por faixa', () => {
    expect(calcularIrrfTabela(0)).toBe(0)
    expect(calcularIrrfTabela(2428.8)).toBe(0)
    expect(calcularIrrfTabela(2700)).toBe(20.34)
    expect(calcularIrrfTabela(3000)).toBe(55.84)
    expect(calcularIrrfTabela(4000)).toBe(224.51)
    expect(calcularIrrfTabela(6269.31)).toBe(815.33)
  })

  it('nunca é negativo', () => {
    expect(calcularIrrfTabela(2430)).toBeGreaterThanOrEqual(0)
    expect(calcularIrrfTabela(-100)).toBe(0)
  })
})

describe('calcularReducaoIr', () => {
  it('até 5.000: min(IR da tabela, 312,89)', () => {
    expect(calcularReducaoIr(5000, 500)).toBe(312.89)
    expect(calcularReducaoIr(3000, 100)).toBe(100)
    expect(calcularReducaoIr(3000, 0)).toBe(0)
  })

  it('entre 5.000,01 e 7.350: fórmula linear limitada ao IR da tabela', () => {
    expect(calcularReducaoIr(6000, 564.85)).toBe(179.75)
    expect(calcularReducaoIr(5200, 357.89)).toBe(286.27)
    expect(calcularReducaoIr(6000, 100)).toBe(100)
  })

  it('acima de 7.350: sem redução', () => {
    expect(calcularReducaoIr(7350.01, 900)).toBe(0)
    expect(calcularReducaoIr(10000, 1569.55)).toBe(0)
  })
})

describe('bordas e erros de entrada', () => {
  const base = { periodo: { tipo: 'meses', meses: 12 } as const, dependentes: 0 }

  it('salário inválido ou zero lança ErroEntrada13 com campo "salario"', () => {
    for (const salario of [0, -1, Number.NaN, Infinity]) {
      expect(() => calcularDecimoTerceiro({ ...base, salario })).toThrow(ErroEntrada13)
    }
    try {
      calcularDecimoTerceiro({ ...base, salario: 0 })
    } catch (e) {
      expect((e as ErroEntrada13).campo).toBe('salario')
    }
  })

  it('pensão maior que o bruto é erro', () => {
    try {
      calcularDecimoTerceiro({ ...base, salario: 3000, pensao: 3000.01 })
      expect.unreachable()
    } catch (e) {
      expect(e).toBeInstanceOf(ErroEntrada13)
      expect((e as ErroEntrada13).campo).toBe('pensao')
    }
  })

  it('1ª parcela informada maior que o bruto é erro', () => {
    try {
      calcularDecimoTerceiro({ ...base, salario: 3000, primeiraParcelaRecebida: 3000.01 })
      expect.unreachable()
    } catch (e) {
      expect(e).toBeInstanceOf(ErroEntrada13)
      expect((e as ErroEntrada13).campo).toBe('primeiraParcelaRecebida')
    }
  })

  it('1ª parcela informada igual ao bruto é aceita (2ª parcela bruta zero)', () => {
    const r = calcularDecimoTerceiro({ ...base, salario: 3000, primeiraParcelaRecebida: 3000 })
    expect(r.segundaBruta).toBe(0)
  })

  it('dependentes inválidos (negativo, não inteiro) é erro', () => {
    expect(() => calcularDecimoTerceiro({ ...base, salario: 3000, dependentes: -1 })).toThrow(ErroEntrada13)
    expect(() => calcularDecimoTerceiro({ ...base, salario: 3000, dependentes: 1.5 })).toThrow(ErroEntrada13)
  })

  it('2ª líquida negativa gera aviso', () => {
    // 1ª parcela informada alta: sobra pouco na 2ª e o INSS/IR do 13º inteiro saem dela
    const r = calcularDecimoTerceiro({ ...base, salario: 3000, primeiraParcelaRecebida: 2900 })
    expect(r.segundaBruta).toBe(100)
    expect(r.segundaLiquida).toBeLessThan(0)
    expect(r.avisos.join(' ')).toMatch(/descontos passam da 2ª parcela/i)
  })

  it('2ª líquida positiva não gera esse aviso', () => {
    const r = calcularDecimoTerceiro({ ...base, salario: 3000 })
    expect(r.avisos.join(' ')).not.toMatch(/descontos passam/i)
  })

  it('pensão reduz a base do IR e sai da 2ª parcela', () => {
    // Salário 8.000, 12 meses, 0 dependentes, pensão 1.000 (conferido à mão):
    // 13º bruto = 8.000 ; 1ª parcela = 4.000
    // INSS faixa a faixa: 1.621,00 x 7,5% = 121,575
    //   + (2.902,84 - 1.621,00) x 9% = 1.281,84 x 9% = 115,3656
    //   + (4.354,27 - 2.902,84) x 12% = 1.451,43 x 12% = 174,1716
    //   + (8.000 - 4.354,27) x 14% = 3.645,73 x 14% = 510,4022
    //   = 921,5144 -> R$ 921,51
    // Deduções = max(921,51 + 1.000 pensão, 607,20) = 1.921,51
    // Base = 8.000 - 1.921,51 = 6.078,49
    // IR pela tabela (faixa de 27,5%): 6.078,49 x 27,5% - 908,73 = 1.671,58475 - 908,73 = 762,85475 -> 762,85
    // Redução da Lei 15.270: 13º > 7.350, logo 0. IRRF = 762,85
    // 2ª bruta = 4.000 ; 2ª líquida = 4.000 - 921,51 - 762,85 - 1.000 = 1.315,64
    // Total líquido = 4.000 + 1.315,64 = 5.315,64
    const r = calcularDecimoTerceiro({ ...base, salario: 8000, dependentes: 0, pensao: 1000 })
    expect(r.bruto).toBe(8000)
    expect(r.inss).toBe(921.51)
    expect(r.baseIrrf).toBe(6078.49)
    expect(r.irrf).toBe(762.85)
    expect(r.pensao).toBe(1000)
    expect(r.segundaLiquida).toBe(1315.64)
    expect(r.totalLiquido).toBe(5315.64)
  })

  it('alíquota efetiva = (INSS + IRRF) / bruto', () => {
    const r = calcularDecimoTerceiro({ ...base, salario: 6000 })
    expect(r.aliquotaEfetiva).toBeCloseTo((641.51 + 385.1) / 6000, 10)
  })
})
