import { describe, expect, it } from 'vitest'
import { calculateCompoundInterest } from './compoundInterest'

// The UI shows values with toFixed(2); assert on the same rounding.
const shown = (value: number) => value.toFixed(2)

describe('calculateCompoundInterest', () => {
  it('1000 at 1% for 12 periods = 1126.83 (interest 126.83)', () => {
    const { total, interest } = calculateCompoundInterest(1000, 1, 12)
    expect(shown(total)).toBe('1126.83')
    expect(shown(interest)).toBe('126.83')
  })

  it('5000 at 0.5% for 24 periods = 5635.80', () => {
    expect(shown(calculateCompoundInterest(5000, 0.5, 24).total)).toBe('5635.80')
  })

  it('100 at 10% for 2 periods = 121.00', () => {
    const { total, interest } = calculateCompoundInterest(100, 10, 2)
    expect(total).toBeCloseTo(121, 10)
    expect(interest).toBeCloseTo(21, 10)
  })

  it('0% rate keeps the principal', () => {
    expect(calculateCompoundInterest(1000, 0, 12)).toEqual({ total: 1000, interest: 0 })
  })

  it('0 periods keeps the principal', () => {
    expect(calculateCompoundInterest(1000, 5, 0)).toEqual({ total: 1000, interest: 0 })
  })

  it('0 principal yields 0', () => {
    expect(calculateCompoundInterest(0, 5, 10)).toEqual({ total: 0, interest: 0 })
  })
})
