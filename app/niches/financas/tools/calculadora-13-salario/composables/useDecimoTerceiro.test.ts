import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { useDecimoTerceiro } from './useDecimoTerceiro'

describe('useDecimoTerceiro: valores em digitação', () => {
  it('"2000," não é erro e calcula', () => {
    const c = useDecimoTerceiro()
    c.salarioTexto.value = '2000,'
    expect(c.erros.value.salario).toBeNull()
    expect(c.resultado.value?.bruto).toBe(2000)
  })
  it('"3." e "0," não geram erro nos campos de ajuste', () => {
    const c = useDecimoTerceiro()
    c.salarioTexto.value = '3000'
    c.mediaTexto.value = '3.'
    c.pensaoTexto.value = '0,'
    expect(c.erros.value.media).toBeNull()
    expect(c.erros.value.pensao).toBeNull()
    expect(c.resultado.value).not.toBeNull()
  })
  it('"2000,," continua erro', () => {
    const c = useDecimoTerceiro()
    c.salarioTexto.value = '2000,,'
    expect(c.erros.value.salario).toMatch(/valor em reais/)
    expect(c.resultado.value).toBeNull()
  })
  it('blur normaliza "2000," para "2.000,00"', () => {
    const c = useDecimoTerceiro()
    c.salarioTexto.value = '2000,'
    c.normalizar('salario')
    expect(c.salarioTexto.value).toBe('2.000,00')
  })
})

describe('useDecimoTerceiro: datas', () => {
  it('ano intermediário da admissão é pendente, sem erro nem "Corrija"', async () => {
    const c = useDecimoTerceiro()
    c.salarioTexto.value = '3000'
    c.modoPeriodo.value = 'admissao'
    c.dataAdmissao.value = '0002-05-10'
    expect(c.erros.value.admissao).toBeNull()
    expect(c.estadoVazio.value).toBe('Informe a data de admissão para contar os meses.')
    c.dataAdmissao.value = '0202-05-10'
    expect(c.estadoVazio.value).toBe('Informe a data de admissão para contar os meses.')
    c.dataAdmissao.value = '2026-05-10'
    expect(c.erros.value.admissao).toBeNull()
    expect(c.resultado.value).not.toBeNull()
  })
  it('erro de admissão só aparece no blur e some ao editar', () => {
    const c = useDecimoTerceiro()
    c.salarioTexto.value = '3000'
    c.modoPeriodo.value = 'admissao'
    c.dataAdmissao.value = '0202-05-10'
    c.sairDataAdmissao()
    expect(c.erros.value.admissao).toBe('Digite uma data válida.')
    c.dataAdmissao.value = '2026-05-10'
    expect(c.erros.value.admissao).toBeNull()
  })
  it('2ª parcela fora de dezembro só dá erro no blur; aviso do prazo segue ao vivo', () => {
    const c = useDecimoTerceiro()
    c.dataSegunda.value = '2026-11-20'
    expect(c.erros.value.dataSegunda).toBeNull()
    c.restaurarDataSegunda()
    expect(c.erros.value.dataSegunda).toMatch(/dezembro de 2026/)
    c.dataSegunda.value = '2026-12-22'
    expect(c.erros.value.dataSegunda).toBeNull()
    expect(c.avisoDataSegunda.value).toMatch(/Depois do prazo da lei/)
  })
  it('2ª parcela com ano intermediário não dá erro ao vivo', () => {
    const c = useDecimoTerceiro()
    c.dataSegunda.value = '0002-12-18'
    expect(c.erros.value.dataSegunda).toBeNull()
  })
})

describe('useDecimoTerceiro: aria-live com debounce', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('atualiza 1000 ms depois do último input e só se o texto mudou', async () => {
    const c = useDecimoTerceiro()
    c.salarioTexto.value = '3000'
    await nextTick()
    vi.advanceTimersByTime(999)
    expect(c.textoAoVivo.value).toBe('')
    vi.advanceTimersByTime(1)
    const primeiro = c.textoAoVivo.value
    expect(primeiro).toMatch(/Total líquido do 13º/)

    // novo input que não muda o texto (outra data com mesmo resultado): continua igual
    c.dataSegunda.value = '2026-12-19'
    await nextTick()
    vi.advanceTimersByTime(1000)
    expect(c.textoAoVivo.value).toBe(primeiro)

    c.salarioTexto.value = '4000'
    await nextTick()
    vi.advanceTimersByTime(1000)
    expect(c.textoAoVivo.value).not.toBe(primeiro)
  })

  it('não anuncia nada em erro e mantém o último texto', async () => {
    const c = useDecimoTerceiro()
    c.salarioTexto.value = '3000'
    await nextTick()
    vi.advanceTimersByTime(1000)
    const anterior = c.textoAoVivo.value
    c.salarioTexto.value = '3000,,'
    await nextTick()
    vi.advanceTimersByTime(1000)
    expect(c.textoAoVivo.value).toBe(anterior)
  })
})
