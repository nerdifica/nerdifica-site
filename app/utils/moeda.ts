/** Arredonda para centavos (meio centavo sobe, tolerando ruído de ponto flutuante). */
export function arredondarCentavos(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100
}

const formatadorReais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const formatadorNumero = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

/** "R$ 1.500,00" (com NBSP entre "R$" e o número). */
export function formatarReais(valor: number): string {
  return formatadorReais.format(valor)
}

/** "1.500,00" */
export function formatarNumeroReais(valor: number): string {
  return formatadorNumero.format(valor)
}

/** Fração em percentual: 0.0829 -> "8,3%". */
export function formatarPercentual(fracao: number, casas = 1): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: casas,
    maximumFractionDigits: casas
  }).format(fracao)
}

/**
 * Lê um valor em reais digitado pelo usuário. Devolve null se inválido.
 * Com vírgula: vírgula decimal (1-2 dígitos) e pontos de milhar só em grupos de 3.
 * Sem vírgula: ponto seguido de 1-2 dígitos finais é decimal; senão é milhar (grupos de 3).
 */
export function lerValorEmReais(texto: string): number | null {
  const limpo = texto.replace(/R\$/gi, '').replace(/[\s ]/g, '')
  if (limpo === '') return null

  const milhar = '\\d{1,3}(?:\\.\\d{3})+'
  const comVirgula = new RegExp(`^(\\d+|${milhar}),(\\d{1,2})$`)
  const semVirgulaMilhar = new RegExp(`^${milhar}$`)

  let normalizado: string
  const m = comVirgula.exec(limpo)
  if (m) {
    normalizado = `${m[1]!.replace(/\./g, '')}.${m[2]}`
  } else if (/^\d+$/.test(limpo)) {
    normalizado = limpo
  } else if (/^\d+\.\d{1,2}$/.test(limpo)) {
    normalizado = limpo
  } else if (semVirgulaMilhar.test(limpo)) {
    normalizado = limpo.replace(/\./g, '')
  } else {
    return null
  }

  const valor = Number(normalizado)
  return Number.isFinite(valor) ? valor : null
}

function dataUtc(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return null
  const [ano, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const data = new Date(Date.UTC(ano, mes - 1, dia))
  if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== dia) {
    return null
  }
  return data
}

const formatadorData = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'UTC',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
})
const formatadorDiaSemana = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'long' })

/** "2026-11-30" -> "30/11/2026". ISO inválida devolve "". */
export function formatarData(iso: string): string {
  const data = dataUtc(iso)
  return data ? formatadorData.format(data) : ''
}

/** "2026-11-30" -> "segunda-feira". ISO inválida devolve "". */
export function diaDaSemana(iso: string): string {
  const data = dataUtc(iso)
  return data ? formatadorDiaSemana.format(data) : ''
}
