const NBSP = '\u00a0'

/** Montant en centimes vers « 1 234,50 € ». Les centimes nuls sont masqués. */
export function formatMoney(cents: number): string {
  const sign = cents < 0 ? '-' : ''
  const value = Math.abs(Math.round(cents))
  const euros = String(Math.floor(value / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP)
  const rest = value % 100
  return `${sign}${euros}${rest ? `,${String(rest).padStart(2, '0')}` : ''}${NBSP}€`
}

export const plural = (count: number, singular: string, many = `${singular}s`) =>
  `${count} ${Math.abs(count) > 1 ? many : singular}`
