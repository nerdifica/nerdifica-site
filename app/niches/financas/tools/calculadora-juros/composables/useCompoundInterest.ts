import { calculateCompoundInterest } from './compoundInterest'

export function useCompoundInterest() {
  const principal = ref(1000)
  const rate = ref(1)
  const periods = ref(12)

  const calculation = computed(() =>
    calculateCompoundInterest(principal.value, rate.value, periods.value)
  )
  const result = computed(() => calculation.value.total)
  const interestEarned = computed(() => calculation.value.interest)

  return { principal, rate, periods, result, interestEarned }
}
