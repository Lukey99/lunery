import type { ExpenseCategory, Mood, Occasion, Reply } from './types'

export const OCCASIONS: Record<Occasion, string> = {
  birthday: 'Anniversaire',
  friends: 'Entre amis',
  housewarming: 'Pendaison de crémaillère',
  couple: 'En couple',
  family: 'En famille',
}

export const MOODS: Record<Mood, string> = {
  festive: 'Festive',
  relaxed: 'Détendue',
  elegant: 'Élégante',
  playful: 'Joueuse',
}

export const REPLIES: Record<Reply, string> = {
  yes: 'Vient',
  maybe: 'Hésite',
  no: 'Absent',
}

export const EXPENSE_CATEGORIES: Record<ExpenseCategory, { label: string; color: string }> = {
  food: { label: 'Repas', color: '#9b72ff' },
  drinks: { label: 'Boissons', color: '#f2b25c' },
  decor: { label: 'Déco', color: '#f7f5f3' },
  activity: { label: 'Animation', color: '#5b4a94' },
  other: { label: 'Autre', color: '#747884' },
}

export const keysOf = <K extends string>(record: Record<K, unknown>) => Object.keys(record) as K[]
