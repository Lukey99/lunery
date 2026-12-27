import { describe, expect, it } from 'vitest'
import {
  addDays,
  daysBetween,
  formatLong,
  formatRelative,
  formatShort,
  hourIn,
  todayIn,
} from '@/domain/dates'

describe('dates', () => {
  it('traverse les mois, les années et le changement d’heure', () => {
    expect(addDays('2026-12-27', 12)).toBe('2027-01-08')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2)
  })
  it('utilise l’heure de Paris, pas celle du serveur', () => {
    const lateEvening = new Date('2026-12-27T23:30:00Z')
    expect(todayIn(lateEvening)).toBe('2026-12-28')
    expect(hourIn(lateEvening)).toBe(0)
  })
  it('écrit les dates en français', () => {
    expect(formatLong('2027-01-08')).toBe('vendredi 8 janvier')
    expect(formatShort('2027-02-03')).toBe('mer. 3 févr.')
    expect(formatRelative('2027-01-08', '2026-12-27')).toBe('Dans 12 jours')
    expect(formatRelative('2026-12-27', '2026-12-27')).toBe('Ce soir')
    expect(formatRelative('2026-12-03', '2026-12-27')).toBe('Il y a 24 jours')
  })
})
