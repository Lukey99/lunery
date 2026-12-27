import { describe, expect, it } from 'vitest'
import { demoParties } from '@/domain/demo'
import { parseLink, searchUrl } from '@/domain/embeds'
import { formatMoney } from '@/domain/format'
import { mutationSchema } from '@/domain/mutations'
import {
  attendance,
  createParty,
  duplicateParty,
  sortTasks,
  spent,
  suggestionsFor,
} from '@/domain/party'
import { recommendThemes } from '@/domain/recommend'
import { reduce } from '@/domain/reducer'
import { getTheme, THEMES } from '@/domain/themes'

const TODAY = '2026-12-27'
const [birthday, , tournament] = demoParties(TODAY)
if (!birthday || !tournament) throw new Error('Démo incomplète')

describe('formatMoney', () => {
  it.each([
    [0, '0 €'],
    [18_000, '180 €'],
    [8_240, '82,40 €'],
    [123_450, '1 234,50 €'],
    [-905, '-9,05 €'],
  ])('%i centimes', (cents, expected) => {
    expect(formatMoney(cents).replaceAll('\u00a0', ' ')).toBe(expected)
  })
})

describe('soirée', () => {
  it('compte les accompagnants, mais seulement pour les « oui »', () => {
    expect(attendance(birthday)).toBe(6)
  })
  it('additionne en centimes, sans erreur d’arrondi', () => {
    expect(spent(birthday)).toBe(8_240)
  })
  it('place les tâches terminées à la fin', () => {
    const done = sortTasks(birthday.tasks).map((task) => task.done)
    expect(done).toEqual([...done].sort((a, b) => Number(a) - Number(b)))
  })
  it('ne prévoit jamais une tâche dans le passé', () => {
    const party = createParty(
      {
        title: 'Ce soir',
        occasion: 'friends',
        mood: 'festive',
        date: TODAY,
        time: '20:00',
        place: '',
        capacity: 8,
        budget: 0,
      },
      getTheme('karaoke'),
      TODAY,
    )
    expect(party.tasks.every((task) => task.dueDate >= TODAY)).toBe(true)
  })
  it('duplique sans invités ni dépenses, avec un nouveau lien et le bilan', () => {
    const copy = duplicateParty(tournament, TODAY)
    expect(copy).toMatchObject({
      guests: [],
      expenses: [],
      review: null,
      lessons: tournament.review,
    })
    expect(copy.inviteToken).not.toBe(tournament.inviteToken)
    expect(copy.tasks.some((task) => task.done)).toBe(false)
    const ids = new Set(tournament.tasks.map(({ id }) => id))
    expect(copy.tasks.some(({ id }) => ids.has(id))).toBe(false)
  })
  it('retire des suggestions ce qui est déjà une tâche', () => {
    const title = getTheme(birthday.themeId).menu[0]!
    const task = { ...birthday.tasks[0]!, title }
    expect(suggestionsFor(birthday).Menu).toContain(title)
    expect(suggestionsFor({ ...birthday, tasks: [task] }).Menu).not.toContain(title)
  })
})

describe('recommandations', () => {
  it('propose trois thèmes différents et justifiés', () => {
    const results = recommendThemes({
      occasion: 'birthday',
      mood: 'playful',
      capacity: 12,
      budget: 15_000,
    })
    expect(new Set(results.map(({ theme }) => theme.id)).size).toBe(3)
    expect(results[0]?.theme.moods).toContain('playful')
    expect(results[0]?.reasons).toContain('Dans ton budget')
  })
  it('signale un budget trop court', () => {
    const [first] = recommendThemes({
      occasion: 'birthday',
      mood: 'festive',
      capacity: 20,
      budget: 0,
    })
    expect(first?.reasons).toContain('Au-dessus de ton budget')
  })
  it('a un catalogue cohérent', () => {
    expect(new Set(THEMES.map(({ id }) => id)).size).toBe(12)
    expect(THEMES.every((theme) => theme.minGuests < theme.maxGuests)).toBe(true)
  })
})

describe('liens', () => {
  it.each([
    [
      'https://www.tiktok.com/@lina/video/7301234567890',
      'TikTok',
      'https://www.tiktok.com/player/v1/7301234567890',
    ],
    ['https://vm.tiktok.com/abc', 'TikTok', null],
    [
      'https://www.instagram.com/reel/Cxyz_-1/?igsh=1',
      'Instagram',
      'https://www.instagram.com/reel/Cxyz_-1/embed',
    ],
    [
      'https://fr.pinterest.com/pin/123456/',
      'Pinterest',
      'https://assets.pinterest.com/ext/embed.html?id=123456',
    ],
    ['https://faux-tiktok.com/@a/video/12', 'faux-tiktok.com', null],
    ['https://tiktok.com.exemple.net/@a/video/12', 'tiktok.com.exemple.net', null],
    ['pas un lien', 'Lien', null],
  ])('%s', (url, source, embedUrl) => {
    expect(parseLink(url)).toEqual({ source, embedUrl })
  })
  it('encode les recherches', () => {
    expect(searchUrl('TikTok', 'Nuit étoilée')).toBe(
      'https://www.tiktok.com/search?q=d%C3%A9co%20soir%C3%A9e%20nuit%20%C3%A9toil%C3%A9e',
    )
  })
})

describe('modifications', () => {
  const state = { parties: [birthday], favorites: [] }
  const task = birthday.tasks[0]!

  it('supprime puis restaure une tâche', () => {
    const removed = reduce(state, { type: 'task.delete', partyId: birthday.id, itemId: task.id })
    expect(removed.parties[0]?.tasks).toHaveLength(birthday.tasks.length - 1)
    const restored = reduce(removed, { type: 'task.save', partyId: birthday.id, item: task })
    expect(restored.parties[0]?.tasks).toContainEqual(task)
    expect(state.parties[0]?.tasks).toHaveLength(7) // l'état d'origine n'est pas modifié
  })
  it('accepte les soirées de démonstration', () => {
    for (const party of demoParties(TODAY))
      expect(mutationSchema.safeParse({ type: 'party.create', party }).error).toBeUndefined()
  })
  it.each([
    ['lien javascript', { url: 'javascript:alert(1)' }],
    ['lien non sécurisé', { url: 'http://exemple.fr' }],
    ['titre vide', { title: '   ' }],
  ])('refuse : %s', (_, change) => {
    const item = { ...birthday.links[0]!, ...change }
    expect(
      mutationSchema.safeParse({ type: 'link.save', partyId: birthday.id, item }).success,
    ).toBe(false)
  })
})
