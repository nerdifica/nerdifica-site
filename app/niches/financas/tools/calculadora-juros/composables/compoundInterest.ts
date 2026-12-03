export interface CompoundInterestResult {
  /** Final amount: principal * (1 + rate/100) ^ periods. */
  total: number
  /** total - principal. */
  interest: number
}

/**
 * Compound interest with the rate given as a percentage per period (1 = 1%).
 * Unrounded: the UI rounds for display (toFixed(2)).
 */
export function calculateCompoundInterest(
  principal: number,
  ratePercent: number,
  periods: number
): CompoundInterestResult {
  const total = principal * Math.pow(1 + ratePercent / 100, periods)
  return { total, interest: total - principal }
}
