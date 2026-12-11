// Formatação e utilidades de interface (sem estado).

const data = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' })
const hora = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short' })
const inteiro = new Intl.NumberFormat('pt-BR')

export const formatarInteiro = (n: number): string => inteiro.format(n)

/** "Sorteado em 11/12/2026 às 14:32" (horário local do navegador). */
export function carimbo(agora: Date): string {
  return `Sorteado em ${data.format(agora)} às ${hora.format(agora)}`
}

/** "2026-12-20" → "20/12/2026" */
export function dataBr(iso: string): string {
  const [a, m, d] = iso.split('-')
  return `${d}/${m}/${a}`
}

export const plural = (n: number, um: string, varios: string): string => `${formatarInteiro(n)} ${n === 1 ? um : varios}`

/** Junta nomes: "Ana, Carla e Davi". */
export function juntar(itens: readonly string[]): string {
  if (itens.length <= 1) return itens.join('')
  return `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`
}

/** Copia texto; usa a área de transferência do navegador, com plano B para navegadores antigos. */
export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    try {
      const area = document.createElement('textarea')
      area.value = texto
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(area)
      return ok
    } catch {
      return false
    }
  }
}
