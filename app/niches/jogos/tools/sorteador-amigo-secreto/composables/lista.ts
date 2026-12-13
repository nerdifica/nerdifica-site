// Leitura das listas de nomes digitadas pelo usuário.

export interface ListaLida {
  itens: string[]
  /** itens cuja chave de comparação já apareceu antes (na ordem em que aparecem) */
  repetidos: string[]
  erros: string[]
}

/** Chave sem diferenciar maiúsculas/minúsculas nem acentos. */
export function chaveComparacao(nome: string): string {
  return nome.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR')
}

function limpar(item: string): string {
  return item.replace(/\s+/g, ' ').trim().normalize('NFC')
}

/**
 * Um item por linha. Se houver uma única linha não vazia com vírgula ou ponto e vírgula,
 * separa por `,`/`;`. Sempre: trim, espaços repetidos colapsados, vazios descartados, NFC.
 */
export function lerLista(texto: string, opcoes: { maxCaracteres?: number } = {}): ListaLida {
  const max = opcoes.maxCaracteres ?? 60
  const linhas = texto.split(/\r\n|\r|\n/).filter((l) => l.trim() !== '')
  const brutos =
    linhas.length === 1 && /[,;]/.test(linhas[0]!) ? linhas[0]!.split(/[,;]/) : linhas
  const itens = brutos.map(limpar).filter((i) => i !== '')

  const erros: string[] = []
  const vistos = new Set<string>()
  const repetidos: string[] = []
  itens.forEach((item, idx) => {
    if ([...item].length > max) erros.push(`O item ${idx + 1} passa de ${max} caracteres`)
    const chave = chaveComparacao(item)
    if (vistos.has(chave)) repetidos.push(item)
    else vistos.add(chave)
  })
  return { itens, repetidos, erros }
}
