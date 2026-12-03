import { generateCpf, generateNome, generatePhone } from './dataGenerator'

export type FieldId = 'cpf' | 'telefone' | 'nome'

export const FIELDS: { id: FieldId; label: string; generate: () => string }[] = [
  { id: 'cpf', label: 'CPF', generate: () => generateCpf() },
  { id: 'telefone', label: 'Telefone', generate: () => generatePhone() },
  { id: 'nome', label: 'Nome', generate: () => generateNome() },
]

export function useDataGenerator() {
  const quantity = ref(5)
  const selectedFields = ref<FieldId[]>(['cpf', 'telefone'])
  const rows = ref<Record<FieldId, string>[]>([])

  function generate() {
    const count = Math.min(Math.max(quantity.value, 1), 10)
    const fields = FIELDS.filter((field) => selectedFields.value.includes(field.id))

    rows.value = Array.from({ length: count }, () => {
      const row = {} as Record<FieldId, string>
      for (const field of fields) row[field.id] = field.generate()
      return row
    })
  }

  return { quantity, selectedFields, rows, generate }
}
