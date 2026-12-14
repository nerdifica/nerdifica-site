import { generateCpf, generateEmpresa, generateNome, generatePhone, type RandomFn } from './dataGenerator'
import { formatarCnpj, gerarCnpj, type FormatoCnpj } from './cnpj'

export type TipoPessoa = 'fisica' | 'juridica'
export type CampoId = 'cpf' | 'telefone' | 'nome' | 'cnpj' | 'razaoSocial' | 'nomeFantasia'

export const CAMPOS: Record<TipoPessoa, { id: CampoId; label: string }[]> = {
  fisica: [
    { id: 'cpf', label: 'CPF' },
    { id: 'telefone', label: 'Telefone' },
    { id: 'nome', label: 'Nome' },
  ],
  juridica: [
    { id: 'cnpj', label: 'CNPJ' },
    { id: 'telefone', label: 'Telefone' },
    { id: 'razaoSocial', label: 'Razão social' },
    { id: 'nomeFantasia', label: 'Nome fantasia' },
  ],
}

export const CAMPOS_PADRAO: Record<TipoPessoa, CampoId[]> = {
  fisica: ['cpf', 'telefone'],
  juridica: ['cnpj', 'razaoSocial'],
}

export type OpcoesLinhas = {
  tipo: TipoPessoa
  formatoCnpj: FormatoCnpj
  campos: CampoId[]
  quantidade: number
}

export function limitarQuantidade(valor: number): number {
  return Math.min(Math.max(Number.isFinite(valor) && valor ? Math.trunc(valor) : 1, 1), 10)
}

/** Monta as linhas na ordem fixa das colunas do tipo; só as colunas escolhidas. */
export function gerarLinhas(opcoes: OpcoesLinhas, random: RandomFn = Math.random): Partial<Record<CampoId, string>>[] {
  const colunas = CAMPOS[opcoes.tipo].filter((c) => opcoes.campos.includes(c.id))
  return Array.from({ length: limitarQuantidade(opcoes.quantidade) }, () => {
    const empresa = opcoes.tipo === 'juridica' ? generateEmpresa(random) : null
    const linha: Partial<Record<CampoId, string>> = {}
    for (const { id } of colunas) {
      if (id === 'cpf') linha.cpf = generateCpf(random)
      else if (id === 'telefone') linha.telefone = generatePhone(random)
      else if (id === 'nome') linha.nome = generateNome(random)
      else if (id === 'cnpj') {
        linha.cnpj = formatarCnpj(
          gerarCnpj({ formato: opcoes.formatoCnpj, ordem: opcoes.formatoCnpj === 'alfanumerico' ? 'aleatoria' : 'matriz' }, random)
        )
      } else if (id === 'razaoSocial') linha.razaoSocial = empresa?.razaoSocial
      else if (id === 'nomeFantasia') linha.nomeFantasia = empresa?.nomeFantasia
    }
    return linha
  })
}
