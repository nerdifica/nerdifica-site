import { detalharCalculo, formatarCnpj, validarCnpj, type ResultadoCnpj } from '../../gerador-de-dados/composables/cnpj'

export const EXEMPLO_CNPJ = '12.ABC.345/01DE-35'
const ATRASO_ARIA_LIVE_MS = 1000

export function mensagemCnpj(r: ResultadoCnpj): { tipo: 'ok' | 'vazio' | 'erro'; texto: string } {
  if (r.valido) {
    const formato = r.formato === 'alfanumerico' ? 'alfanumérico' : 'numérico'
    return { tipo: 'ok', texto: `Dígitos verificadores corretos. Formato ${formato}: ${formatarCnpj(r.cnpj)}.` }
  }
  switch (r.motivo) {
    case 'vazio':
      return { tipo: 'vazio', texto: 'Digite um CNPJ com ou sem pontuação.' }
    case 'caractere':
      return { tipo: 'erro', texto: `O caractere “${r.caractere}” não é aceito. Use só números e letras de A a Z, sem acento.` }
    case 'tamanho':
      return { tipo: 'erro', texto: `O CNPJ tem 14 caracteres; este tem ${r.tamanho}.` }
    case 'dv-nao-numerico':
      return { tipo: 'erro', texto: 'Os dois últimos caracteres são dígitos verificadores e só podem ser números.' }
    case 'base-zerada':
      return { tipo: 'erro', texto: 'Uma sequência só de zeros não é um CNPJ.' }
    case 'dv-incorreto':
      return {
        tipo: 'erro',
        texto: `Os dígitos verificadores não fecham: o cálculo dá ${r.dvEsperado}, e o número termina em ${r.dvInformado}.`,
      }
  }
}

export function useValidadorCnpj() {
  const texto = ref(EXEMPLO_CNPJ)
  const resultado = computed(() => validarCnpj(texto.value))
  const mensagem = computed(() => mensagemCnpj(resultado.value))
  const calculo = computed(() => {
    const r = resultado.value
    if (r.valido) return detalharCalculo(r.cnpj)
    if (r.motivo === 'dv-incorreto') {
      const n = texto.value.trim().toUpperCase().replace(/[.\-/\s]/g, '')
      return detalharCalculo(n)
    }
    return null
  })

  const textoAoVivo = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(
    mensagem,
    (m) => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (m.texto !== textoAoVivo.value) textoAoVivo.value = m.texto
      }, ATRASO_ARIA_LIVE_MS)
    },
    { immediate: true }
  )
  onBeforeUnmount(() => clearTimeout(timer))

  return { texto, resultado, mensagem, calculo, textoAoVivo }
}
