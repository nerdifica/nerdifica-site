import { formatarData, lerValorEmReais } from '../../../../../utils/moeda'

/**
 * Lê um campo de valor em reais durante a digitação: ignora uma vírgula ou
 * ponto final pendente ("2000," -> 2000). "2000,," continua inválido.
 */
export function lerCampoReais(texto: string): number | null {
  return lerValorEmReais(texto.replace(/[.,]\s*$/, ''))
}

export type EstadoData = 'vazia' | 'pendente' | 'valida' | 'invalida'

/**
 * Classifica o valor de um input de data (YYYY-MM-DD).
 * Ano antes de 1900 é "pendente": costuma ser só o meio da digitação do ano.
 */
export function classificarData(iso: string, limites: { min: string; max: string }): EstadoData {
  if (!iso) return 'vazia'
  const m = /^(\d{4,})-\d{2}-\d{2}$/.exec(iso)
  if (m && Number(m[1]) < 1900) return 'pendente'
  if (!m || m[1]!.length !== 4 || formatarData(iso) === '') return 'invalida'
  return iso < limites.min || iso > limites.max ? 'invalida' : 'valida'
}
