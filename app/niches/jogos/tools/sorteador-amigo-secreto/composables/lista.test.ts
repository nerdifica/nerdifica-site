import { describe, expect, it } from 'vitest'
import { lerLista } from './lista'

describe('lerLista', () => {
  it('um item por linha, com trim e sem vazios', () => {
    expect(lerLista('Ana\n  Bruno \n\nCarla').itens).toEqual(['Ana', 'Bruno', 'Carla'])
  })
  it('linha única com vírgula ou ponto e vírgula separa por eles', () => {
    expect(lerLista('Ana, Bruno; Carla').itens).toEqual(['Ana', 'Bruno', 'Carla'])
  })
  it('duas linhas não separam por vírgula', () => {
    expect(lerLista('Silva, Ana\nBruno').itens).toEqual(['Silva, Ana', 'Bruno'])
  })
  it('repetidos ignoram maiúsculas e acentos', () => {
    const r = lerLista('Ana\nana\nÁna')
    expect(r.itens).toHaveLength(3)
    expect(r.repetidos).toEqual(['ana', 'Ána'])
  })
  it('item de 61 caracteres vira erro', () => {
    expect(lerLista('x'.repeat(61)).erros).toEqual(['O item 1 passa de 60 caracteres'])
    expect(lerLista('x'.repeat(60)).erros).toEqual([])
  })
  it('colapsa espaços internos', () => {
    expect(lerLista('Ana    Maria').itens).toEqual(['Ana Maria'])
  })
})
