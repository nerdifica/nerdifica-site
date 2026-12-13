// Link do participante: carga JSON → UTF-8 → base64url, no fragmento (#amigo=...).
// ATENÇÃO: é codificação, não criptografia. Quem tem o link lê o par.
import { ALFABETO_CODIGO } from './amigoSecreto'

export interface CargaAmigo {
  v: 1
  c: string
  de: string
  para: string
  ev?: string
  val?: string
  dt?: string
}

export const PREFIXO_FRAGMENTO = '#amigo='
const MAX_FRAGMENTO = 1500

const encoder = new TextEncoder()

function paraBase64Url(bytes: Uint8Array): string {
  let binario = ''
  for (const b of bytes) binario += String.fromCharCode(b)
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function deBase64Url(texto: string): Uint8Array {
  const base64 = texto.replace(/-/g, '+').replace(/_/g, '/')
  const binario = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4))
  return Uint8Array.from(binario, (c) => c.charCodeAt(0))
}

/** Todos os links do sorteio saem com o mesmo comprimento (campo `p` de preenchimento). */
export function codificarLinks(base: string, cargas: readonly CargaAmigo[]): string[] {
  const semPreenchimento = cargas.map((c) => encoder.encode(JSON.stringify(c)).length)
  const alvo = Math.max(0, ...semPreenchimento)
  return cargas.map((carga, i) => {
    const p = 'x'.repeat(alvo - semPreenchimento[i]!)
    const json = JSON.stringify({ ...carga, p })
    return base + PREFIXO_FRAGMENTO + paraBase64Url(encoder.encode(json))
  })
}

const ehTexto = (v: unknown, max: number): v is string =>
  typeof v === 'string' && v.length > 0 && [...v].length <= max

export function decodificarFragmento(hash: string): CargaAmigo | null {
  try {
    const resto = hash.startsWith(PREFIXO_FRAGMENTO)
      ? hash.slice(PREFIXO_FRAGMENTO.length)
      : hash.startsWith('amigo=')
        ? hash.slice('amigo='.length)
        : null
    if (resto === null || resto.length > MAX_FRAGMENTO || !/^[A-Za-z0-9_-]+$/.test(resto)) return null
    const json = new TextDecoder('utf-8', { fatal: true }).decode(deBase64Url(resto))
    const o: unknown = JSON.parse(json)
    if (typeof o !== 'object' || o === null || Array.isArray(o)) return null
    const r = o as Record<string, unknown>
    if (r.v !== 1) return null
    if (typeof r.c !== 'string' || r.c.length !== 4 || [...r.c].some((ch) => !ALFABETO_CODIGO.includes(ch))) return null
    if (!ehTexto(r.de, 40) || !ehTexto(r.para, 40) || r.de === r.para) return null
    const carga: CargaAmigo = { v: 1, c: r.c, de: r.de, para: r.para }
    if (r.ev !== undefined) {
      if (typeof r.ev !== 'string' || [...r.ev].length > 60) return null
      carga.ev = r.ev
    }
    if (r.val !== undefined) {
      if (typeof r.val !== 'string' || [...r.val].length > 30) return null
      carga.val = r.val
    }
    if (r.dt !== undefined) {
      if (typeof r.dt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.dt)) return null
      carga.dt = r.dt
    }
    return carga
  } catch {
    return null
  }
}
