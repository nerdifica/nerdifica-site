import { diaDaSemana } from '../../../../../utils/moeda'
import { REGRAS_2026 } from './regras2026'

export type IdMarco = 'inicio-janela' | 'prazo-primeira' | 'hoje' | 'segunda-parcela' | 'prazo-legal'

export interface MarcoLinhaTempo {
  id: IdMarco
  rotulo: string
  iso: string
  /** 0..1, proporcional ao dia do ano. */
  posicao: number
  diaSemana: string
}

function lerIso(iso: string): { ano: number; mes: number; dia: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return null
  const [ano, mes, dia] = [Number(m[1]), Number(m[2]) - 1, Number(m[3])]
  const d = new Date(Date.UTC(ano, mes, dia))
  if (d.getUTCFullYear() !== ano || d.getUTCMonth() !== mes || d.getUTCDate() !== dia) return null
  return { ano, mes, dia }
}

const MS_POR_DIA = 86_400_000

/**
 * Posição 0..1 da data no ano: 01/01 = 0, 31/12 = 1 (proporcional ao dia do ano).
 * Datas fora do ano são limitadas a 0 ou 1. ISO inválida lança RangeError.
 */
export function posicaoNoAno(iso: string, ano = 2026): number {
  const data = lerIso(iso)
  if (!data) throw new RangeError(`Data ISO inválida: "${iso}"`)
  if (data.ano < ano) return 0
  if (data.ano > ano) return 1
  const inicio = Date.UTC(ano, 0, 1)
  const fim = Date.UTC(ano, 11, 31)
  const indice = (Date.UTC(data.ano, data.mes, data.dia) - inicio) / MS_POR_DIA
  return indice / ((fim - inicio) / MS_POR_DIA)
}

/**
 * Marcos da linha do tempo de 2026, em ordem de data. A data da 2ª parcela inválida
 * (ex.: campo incompleto) usa a data padrão. "hoje" só entra se for uma data de 2026.
 */
export function marcosDoAno(dataSegundaParcela: string, hojeIso?: string): MarcoLinhaTempo[] {
  const { datas, ano } = REGRAS_2026
  const segunda = lerIso(dataSegundaParcela) ? dataSegundaParcela : datas.padraoSegunda

  const base: Array<Pick<MarcoLinhaTempo, 'id' | 'rotulo' | 'iso'>> = [
    { id: 'inicio-janela', rotulo: 'Início da janela da 1ª parcela', iso: datas.inicioJanelaPrimeira },
    { id: 'prazo-primeira', rotulo: 'Prazo da 1ª parcela', iso: datas.prazoPrimeira },
    { id: 'segunda-parcela', rotulo: 'Pagamento da 2ª parcela (data escolhida)', iso: segunda },
    { id: 'prazo-legal', rotulo: 'Prazo da lei para a 2ª parcela', iso: datas.prazoLegalSegunda }
  ]

  const hoje = hojeIso ? lerIso(hojeIso) : null
  if (hojeIso && hoje && hoje.ano === ano) {
    base.push({ id: 'hoje', rotulo: 'Hoje', iso: hojeIso })
  }

  return base
    .map((m) => ({ ...m, posicao: posicaoNoAno(m.iso, ano), diaSemana: diaDaSemana(m.iso) }))
    .sort((a, b) => a.iso.localeCompare(b.iso))
}
