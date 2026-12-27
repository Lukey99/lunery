import type { IsoDate } from './types'

// Lunery s'adresse à un public français. Fixer le fuseau et formater à la main
// garantit le même texte côté serveur et côté navigateur (pas d'erreur d'hydratation).
const TIME_ZONE = 'Europe/Paris'
const DAY_MS = 86_400_000

const WEEKDAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
]
const SHORT_MONTHS = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
]

const toUtc = (date: IsoDate) => new Date(`${date}T00:00:00Z`)

export const todayIn = (now = new Date()): IsoDate =>
  new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(now)

export const hourIn = (now = new Date()): number =>
  Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: TIME_ZONE,
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(now),
  )

export const addDays = (date: IsoDate, days: number): IsoDate =>
  new Date(toUtc(date).getTime() + days * DAY_MS).toISOString().slice(0, 10)

export const daysBetween = (from: IsoDate, to: IsoDate): number =>
  Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / DAY_MS)

export function dateParts(date: IsoDate) {
  const value = toUtc(date)
  return {
    day: value.getUTCDate(),
    weekday: WEEKDAYS[value.getUTCDay()]!,
    month: MONTHS[value.getUTCMonth()]!,
    shortMonth: SHORT_MONTHS[value.getUTCMonth()]!,
    year: value.getUTCFullYear(),
  }
}

/** « vendredi 8 janvier » */
export const formatLong = (date: IsoDate) => {
  const { weekday, day, month } = dateParts(date)
  return `${weekday} ${day} ${month}`
}

/** « ven. 8 janv. » */
export const formatShort = (date: IsoDate) => {
  const { weekday, day, shortMonth } = dateParts(date)
  return `${weekday.slice(0, 3)}. ${day} ${shortMonth}`
}

/** « Ce soir », « Dans 12 jours », « Il y a 3 jours » */
export function formatRelative(date: IsoDate, today: IsoDate): string {
  const days = daysBetween(today, date)
  if (days === 0) return 'Ce soir'
  if (days === 1) return 'Demain'
  if (days === -1) return 'Hier'
  return days > 0 ? `Dans ${days} jours` : `Il y a ${-days} jours`
}
