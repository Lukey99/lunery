import { MOODS } from './labels'
import { THEMES } from './themes'
import type { Mood, Occasion, Theme } from './types'

export interface Criteria {
  occasion: Occasion
  mood: Mood
  capacity: number
  /** Budget total, en centimes. */
  budget: number
}

export interface Recommendation {
  theme: Theme
  score: number
  reasons: string[]
}

function evaluate(theme: Theme, criteria: Criteria): Recommendation {
  const reasons: string[] = []
  let score = 0

  const occasionRank = theme.occasions.indexOf(criteria.occasion)
  if (occasionRank >= 0) {
    score += 3 - occasionRank * 0.2
    reasons.push('Adapté à l’occasion')
  }

  const moodRank = theme.moods.indexOf(criteria.mood)
  if (moodRank >= 0) {
    score += 3 - moodRank * 0.3
    reasons.push(`Ambiance ${MOODS[criteria.mood].toLowerCase()}`)
  }

  const affordable = criteria.budget / criteria.capacity
  if (theme.costPerGuest <= affordable) {
    score += 2.5
    reasons.push('Dans ton budget')
  } else {
    score -= (theme.costPerGuest - affordable) / 300
    reasons.push('Au-dessus de ton budget')
  }

  if (criteria.capacity >= theme.minGuests && criteria.capacity <= theme.maxGuests) {
    score += 2
    reasons.push(`Bien à ${criteria.capacity}`)
  } else {
    score -= 2
  }

  return { theme, score, reasons }
}

/** Classement explicable : chaque thème dit pourquoi il est proposé. */
export const recommendThemes = (criteria: Criteria, count = 3): Recommendation[] =>
  THEMES.map((theme) => evaluate(theme, criteria))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
