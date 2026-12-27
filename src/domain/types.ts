export type Occasion = 'birthday' | 'friends' | 'housewarming' | 'couple' | 'family'
export type Mood = 'festive' | 'relaxed' | 'elegant' | 'playful'
export type Reply = 'yes' | 'maybe' | 'no'
export type ExpenseCategory = 'food' | 'drinks' | 'decor' | 'activity' | 'other'
export type InspirationCategory = 'decor' | 'menu' | 'mood'

/** Date civile au format AAAA-MM-JJ, sans heure ni fuseau. */
export type IsoDate = string

export interface Theme {
  id: string
  name: string
  tagline: string
  /** Par ordre de pertinence : la première valeur convient le mieux. */
  occasions: Occasion[]
  moods: Mood[]
  /** En centimes. */
  costPerGuest: number
  minGuests: number
  maxGuests: number
  dressCode: string
  music: string
  decor: string[]
  menu: string[]
  activities: string[]
  prepTasks: string[]
}

export interface Inspiration {
  id: string
  title: string
  category: InspirationCategory
  image: string
  video?: string
  height: number
}

export interface Guest {
  id: string
  name: string
  reply: Reply
  companions: number
  message: string
  createdAt: number
}

export interface Task {
  id: string
  title: string
  dueDate: IsoDate
  assignee: string
  done: boolean
  createdAt: number
}

export interface Expense {
  id: string
  label: string
  category: ExpenseCategory
  /** En centimes. */
  amount: number
  createdAt: number
}

export interface SharedLink {
  id: string
  title: string
  url: string
  addedBy: string
  createdAt: number
}

export interface Review {
  rating: number
  keep: string
  improve: string
}

export interface Party {
  id: string
  /** Secret du lien d'invitation : le renouveler désactive l'ancien lien. */
  inviteToken: string
  title: string
  occasion: Occasion
  themeId: string
  date: IsoDate
  time: string
  place: string
  dressCode: string
  capacity: number
  /** En centimes. */
  budget: number
  organizers: string[]
  playlistUrl: string
  keptIdeas: string[]
  review: Review | null
  /** Bilan de la soirée d'origine, quand celle-ci a été dupliquée. */
  lessons: Review | null
  guests: Guest[]
  tasks: Task[]
  expenses: Expense[]
  links: SharedLink[]
}

/** Ce qu'un invité a le droit de voir. */
export type PublicParty = Pick<
  Party,
  'inviteToken' | 'title' | 'themeId' | 'date' | 'time' | 'place' | 'dressCode'
>
