import { addDays } from './dates'
import { searchUrl } from './embeds'
import { createParty, type PartyDraft } from './party'
import { getTheme } from './themes'
import type { ExpenseCategory, IsoDate, Party, Reply } from './types'

let clock = 0
const stamp = () => ({
  id: crypto.randomUUID(),
  createdAt: Date.now() + clock++,
})
const guest = (name: string, reply: Reply, companions = 0, message = '') => ({
  ...stamp(),
  name,
  reply,
  companions,
  message,
})
const expense = (label: string, category: ExpenseCategory, amount: number) => ({
  ...stamp(),
  label,
  category,
  amount,
})

/** Soirées fictives, datées par rapport à aujourd'hui pour que la démo reste vivante. */
export function demoParties(today: IsoDate): Party[] {
  const make = (themeId: string, draft: Omit<PartyDraft, 'mood'>) =>
    createParty({ mood: 'festive', ...draft }, getTheme(themeId), today)

  const birthday = make('nuit-etoilee', {
    title: 'Les 30 ans de Nora',
    occasion: 'birthday',
    date: addDays(today, 12),
    time: '19:30',
    place: 'Chez Lina, sur la terrasse',
    capacity: 12,
    budget: 18_000,
  })
  birthday.organizers = ['Moi', 'Lina']
  birthday.guests = [
    guest('Lina', 'yes'),
    guest('Samir', 'yes', 1, 'J’apporte le télescope !'),
    guest('Inès', 'yes'),
    guest('Hugo', 'maybe', 0, 'Je confirme jeudi.'),
    guest('Maëlle', 'yes', 1),
    guest('Yanis', 'no', 0, 'Je serai en déplacement.'),
  ]
  birthday.tasks = [
    ...birthday.tasks.map((task, index) => ({
      ...task,
      done: index < 3,
      assignee: { 4: 'Moi', 5: 'Lina' }[index] ?? '',
    })),
    {
      ...stamp(),
      title: 'Commander le gâteau',
      dueDate: addDays(today, -1),
      assignee: 'Moi',
      done: false,
    },
  ]
  birthday.expenses = [
    expense('Guirlandes et bougies', 'decor', 3_490),
    expense('Acompte du gâteau', 'food', 2_500),
    expense('Jus et sirops', 'drinks', 2_250),
  ]
  birthday.links = [
    {
      ...stamp(),
      title: 'Idées de tables sous les étoiles',
      url: searchUrl('TikTok', 'nuit étoilée'),
      addedBy: 'Lina',
    },
    {
      ...stamp(),
      title: 'Guirlandes pour la terrasse',
      url: searchUrl('Pinterest', 'nuit étoilée'),
      addedBy: 'Moi',
    },
  ]

  const karaoke = make('karaoke', {
    title: 'Karaoké du nouvel appart',
    occasion: 'housewarming',
    date: addDays(today, 38),
    time: '20:00',
    place: 'Chez moi',
    capacity: 18,
    budget: 15_000,
  })
  karaoke.guests = [guest('Inès', 'yes'), guest('Hugo', 'yes')]
  karaoke.tasks = karaoke.tasks.map((task, index) => ({
    ...task,
    done: index === 0,
  }))

  const tournament = make('soiree-jeux', {
    title: 'Tournoi d’automne',
    occasion: 'friends',
    date: addDays(today, -24),
    time: '18:00',
    place: 'Chez Samir',
    capacity: 10,
    budget: 8_000,
  })
  tournament.tasks = tournament.tasks.map((task) => ({
    ...task,
    done: true,
    dueDate: addDays(tournament.date, -3),
  }))
  tournament.guests = [
    guest('Lina', 'yes'),
    guest('Samir', 'yes'),
    guest('Hugo', 'yes', 1),
    guest('Inès', 'yes'),
  ]
  tournament.expenses = [expense('Repas', 'food', 4_800), expense('Trophée', 'activity', 1_200)]
  tournament.review = {
    rating: 4,
    keep: 'Les équipes tirées au sort',
    improve: 'Prévoir une deuxième table',
  }

  return [birthday, karaoke, tournament]
}
