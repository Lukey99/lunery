import { addDays, daysBetween } from './dates'
import { getTheme } from './themes'
import type { IsoDate, Mood, Occasion, Party, Review, Task, Theme } from './types'

export const MAX_COMPANIONS = 5

export const attendance = (party: Party) =>
  party.guests
    .filter((guest) => guest.reply === 'yes')
    .reduce((total, guest) => total + 1 + guest.companions, 0)

export const spent = (party: Party) =>
  party.expenses.reduce((total, expense) => total + expense.amount, 0)

export const doneCount = (party: Party) => party.tasks.filter((task) => task.done).length

export const isPast = (party: Party, today: IsoDate) => party.date < today

export const isLate = (task: Task, today: IsoDate) => !task.done && task.dueDate < today

/** À faire d'abord, puis par échéance. */
export const sortTasks = (tasks: Task[]) =>
  [...tasks].sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      a.dueDate.localeCompare(b.dueDate) ||
      a.createdAt - b.createdAt,
  )

export const upcoming = (parties: Party[], today: IsoDate) =>
  parties.filter((p) => !isPast(p, today)).sort((a, b) => a.date.localeCompare(b.date))

export const past = (parties: Party[], today: IsoDate) =>
  parties.filter((p) => isPast(p, today)).sort((a, b) => b.date.localeCompare(a.date))

const notBefore = (date: IsoDate, min: IsoDate) => (date < min ? min : date)

export function planTasks(theme: Theme, date: IsoDate, today: IsoDate): Task[] {
  const plan: [title: string, daysBefore: number][] = [
    ['Envoyer les invitations', 21],
    [theme.prepTasks[0] ?? 'Préparer la déco', 10],
    ['Confirmer le nombre d’invités', 6],
    ['Préparer la playlist', 4],
    ['Faire les courses', 2],
    [theme.prepTasks[1] ?? 'Installer la déco', 1],
  ]
  return plan.map(([title, daysBefore], index) => ({
    id: crypto.randomUUID(),
    title,
    dueDate: notBefore(addDays(date, -daysBefore), today),
    assignee: '',
    done: false,
    createdAt: Date.now() + index,
  }))
}

export interface PartyDraft {
  title: string
  occasion: Occasion
  mood: Mood
  date: IsoDate
  time: string
  place: string
  capacity: number
  budget: number
}

export function createParty(draft: PartyDraft, theme: Theme, today: IsoDate): Party {
  return {
    id: crypto.randomUUID(),
    inviteToken: crypto.randomUUID(),
    title: draft.title,
    occasion: draft.occasion,
    themeId: theme.id,
    date: draft.date,
    time: draft.time,
    place: draft.place,
    dressCode: theme.dressCode,
    capacity: draft.capacity,
    budget: draft.budget,
    organizers: ['Moi'],
    playlistUrl: '',
    keptIdeas: [],
    review: null,
    lessons: null,
    guests: [],
    tasks: planTasks(theme, draft.date, today),
    expenses: [],
    links: [],
  }
}

/** Reprend le thème et les tâches, mais ni les invités ni les dépenses. */
export function duplicateParty(party: Party, today: IsoDate): Party {
  const date = addDays(today, 30)
  const lessons: Review | null = party.review ?? party.lessons
  return {
    ...party,
    id: crypto.randomUUID(),
    inviteToken: crypto.randomUUID(),
    title: `${party.title} (copie)`.slice(0, 60),
    date,
    guests: [],
    expenses: [],
    review: null,
    lessons,
    links: party.links.map((link) => ({ ...link, id: crypto.randomUUID() })),
    tasks: party.tasks.map((task) => ({
      ...task,
      id: crypto.randomUUID(),
      done: false,
      dueDate: notBefore(addDays(date, daysBetween(party.date, task.dueDate)), today),
    })),
  }
}

export function suggestionsFor(party: Party) {
  const theme = getTheme(party.themeId)
  const missing = (items: string[]) =>
    items.filter((item) => !party.tasks.some((task) => task.title === item))
  return {
    Déco: missing(theme.decor),
    Menu: missing(theme.menu),
    Activités: missing(theme.activities),
  }
}

export function inviteMessage(party: Party, dateLabel: string, url: string) {
  return [
    `Tu es invité·e : ${party.title}`,
    `${dateLabel} à ${party.time}${party.place ? `, ${party.place}` : ''}`,
    `Thème : ${getTheme(party.themeId).name}`,
    party.dressCode && `Tenue : ${party.dressCode}`,
    `Réponds ici : ${url}`,
  ]
    .filter(Boolean)
    .join('\n')
}
