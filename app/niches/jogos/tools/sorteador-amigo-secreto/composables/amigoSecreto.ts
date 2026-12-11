// Sorteio do amigo secreto: atribuição = permutação π (o participante i entrega para π(i)).
// Proibido: π(i) = i e todo par das restrições. Aleatoriedade só via `rnd`.
import { cicloUnico, embaralhar, type InteiroAbaixo } from './aleatorio'
import { chaveComparacao } from './lista'

export interface Restricao {
  de: string
  para: string
  doisSentidos: boolean
}

export type ResultadoAmigo =
  | { ok: true; pares: { de: string; para: string }[]; codigo: string; tentativas: number }
  | {
      ok: false
      motivo: 'poucos' | 'repetidos' | 'sem-opcao' | 'inviavel' | 'roda-impossivel' | 'restrito-demais'
      nome?: string
    }

export const ALFABETO_CODIGO = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const MAX_TENTATIVAS_PADRAO = 20_000

/** Chave de um par proibido: índices "i,j" (i não pode tirar j). */
export const chavePar = (i: number, j: number): string => `${i},${j}`

/**
 * Existe atribuição possível? Procura um emparelhamento perfeito no grafo "quem pode tirar quem"
 * com caminhos aumentantes (Kuhn), O(n³). `proibidos` usa chavePar(i, j) com índices.
 */
export function viavel(participantes: readonly string[], proibidos: Set<string>): boolean {
  const n = participantes.length
  const dono: number[] = new Array(n).fill(-1) // dono[j] = quem tira j
  const tentar = (i: number, visto: boolean[]): boolean => {
    for (let j = 0; j < n; j++) {
      if (j === i || proibidos.has(chavePar(i, j)) || visto[j]) continue
      visto[j] = true
      if (dono[j] === -1 || tentar(dono[j]!, visto)) {
        dono[j] = i
        return true
      }
    }
    return false
  }
  for (let i = 0; i < n; i++) {
    if (!tentar(i, new Array(n).fill(false))) return false
  }
  return true
}

export function sortearAmigoSecreto(
  participantes: readonly string[],
  restricoes: readonly Restricao[],
  opcoes: { rodaUnica: boolean; maxTentativas?: number },
  rnd: InteiroAbaixo
): ResultadoAmigo {
  const n = participantes.length
  if (n < 3) return { ok: false, motivo: 'poucos' }
  const indice = new Map<string, number>()
  for (let i = 0; i < n; i++) {
    const chave = chaveComparacao(participantes[i]!)
    if (indice.has(chave)) return { ok: false, motivo: 'repetidos', nome: participantes[i] }
    indice.set(chave, i)
  }

  const proibidos = new Set<string>()
  for (const r of restricoes) {
    const a = indice.get(chaveComparacao(r.de))
    const b = indice.get(chaveComparacao(r.para))
    if (a === undefined || b === undefined || a === b) continue
    proibidos.add(chavePar(a, b))
    if (r.doisSentidos) proibidos.add(chavePar(b, a))
  }

  for (let i = 0; i < n; i++) {
    let opcoesDe = 0
    for (let j = 0; j < n; j++) if (j !== i && !proibidos.has(chavePar(i, j))) opcoesDe++
    if (opcoesDe === 0) return { ok: false, motivo: 'sem-opcao', nome: participantes[i] }
  }
  if (!viavel(participantes, proibidos)) return { ok: false, motivo: 'inviavel' }

  const max = opcoes.maxTentativas ?? MAX_TENTATIVAS_PADRAO
  const identidade = Array.from({ length: n }, (_, i) => i)
  for (let t = 1; t <= max; t++) {
    // Candidatas uniformes: aceitar a primeira que serve mantém a uniformidade entre as válidas.
    const perm = opcoes.rodaUnica ? cicloUnico(identidade, rnd) : embaralhar(identidade, rnd)
    if (perm.every((destino, i) => destino !== i && !proibidos.has(chavePar(i, destino)))) {
      return {
        ok: true,
        pares: perm.map((destino, i) => ({ de: participantes[i]!, para: participantes[destino]! })),
        codigo: gerarCodigo(rnd),
        tentativas: t,
      }
    }
  }
  return { ok: false, motivo: opcoes.rodaUnica ? 'roda-impossivel' : 'restrito-demais' }
}

export function gerarCodigo(rnd: InteiroAbaixo): string {
  let codigo = ''
  for (let i = 0; i < 4; i++) codigo += ALFABETO_CODIGO[rnd(ALFABETO_CODIGO.length)]
  return codigo
}

export function mensagemErroAmigo(r: Extract<ResultadoAmigo, { ok: false }>): string {
  switch (r.motivo) {
    case 'poucos':
      return 'Para o amigo secreto, informe pelo menos 3 participantes.'
    case 'repetidos':
      return `${r.nome ?? 'Um nome'} aparece mais de uma vez; diferencie, por exemplo Ana S. e Ana P.`
    case 'sem-opcao':
      return `${r.nome ?? 'Alguém'} não pode tirar ninguém com essas restrições.`
    case 'inviavel':
      return 'Com essas restrições não existe um sorteio possível. Tire alguma restrição.'
    case 'roda-impossivel':
      return 'Não deu para formar uma roda única com essas restrições. Desmarque a roda única ou tire alguma restrição.'
    case 'restrito-demais':
      return 'Restrições demais para sortear com segurança. Tire alguma restrição.'
  }
}
