import { z } from 'zod'
import { MAX_COMPANIONS } from './party'
import { findTheme } from './themes'
import type { Party } from './types'

const id = z.uuid()
const timestamp = z.number().int().nonnegative()
const isoDate = z.iso.date()
const text = (max: number) => z.string().trim().max(max)
const required = (max: number) => text(max).min(1)
/** Bloque notamment les liens « javascript: ». */
const httpsUrl = z.url({ protocol: /^https$/ }).max(500)

const guest = z.object({
  id,
  name: required(40),
  reply: z.enum(['yes', 'maybe', 'no']),
  companions: z.number().int().min(0).max(MAX_COMPANIONS),
  message: text(120),
  createdAt: timestamp,
})
const task = z.object({
  id,
  title: required(80),
  dueDate: isoDate,
  assignee: text(30),
  done: z.boolean(),
  createdAt: timestamp,
})
const expense = z.object({
  id,
  label: required(60),
  category: z.enum(['food', 'drinks', 'decor', 'activity', 'other']),
  amount: z.number().int().min(1).max(1_000_000),
  createdAt: timestamp,
})
const link = z.object({
  id,
  title: required(70),
  url: httpsUrl,
  addedBy: required(30),
  createdAt: timestamp,
})
const review = z.object({
  rating: z.number().int().min(0).max(5),
  keep: text(400),
  improve: text(400),
})

const details = z.object({
  inviteToken: id,
  title: required(60),
  occasion: z.enum(['birthday', 'friends', 'housewarming', 'couple', 'family']),
  themeId: z.string().refine((value) => findTheme(value) !== undefined, 'Thème inconnu'),
  date: isoDate,
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  place: text(80),
  dressCode: text(80),
  capacity: z.number().int().min(2).max(100),
  budget: z.number().int().min(0).max(1_000_000),
  organizers: z.array(required(30)).min(1).max(10),
  playlistUrl: z.union([z.literal(''), httpsUrl]),
  keptIdeas: z.array(z.string().max(60)).max(50),
  review: review.nullable(),
  lessons: review.nullable(),
})

const party = details.extend({
  id,
  guests: z.array(guest).max(100),
  tasks: z.array(task).max(100),
  expenses: z.array(expense).max(200),
  links: z.array(link).max(50),
})

/**
 * Toute modification faite par un organisateur passe par une de ces formes.
 * Le navigateur l'applique tout de suite (reducer.ts), puis le serveur la valide
 * avec ce schéma avant de l'écrire (server/apply.ts).
 */
export const mutationSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('party.create'), party }),
  z.object({
    type: z.literal('party.update'),
    partyId: id,
    patch: details.partial(),
  }),
  z.object({ type: z.literal('party.delete'), partyId: id }),
  z.object({ type: z.literal('guest.save'), partyId: id, item: guest }),
  z.object({ type: z.literal('guest.delete'), partyId: id, itemId: id }),
  z.object({ type: z.literal('task.save'), partyId: id, item: task }),
  z.object({ type: z.literal('task.delete'), partyId: id, itemId: id }),
  z.object({ type: z.literal('expense.save'), partyId: id, item: expense }),
  z.object({ type: z.literal('expense.delete'), partyId: id, itemId: id }),
  z.object({ type: z.literal('link.save'), partyId: id, item: link }),
  z.object({ type: z.literal('link.delete'), partyId: id, itemId: id }),
  z.object({
    type: z.literal('favorites.set'),
    themeIds: z.array(z.string().max(40)).max(50),
  }),
])

export type Mutation = z.infer<typeof mutationSchema>
export type PartyPatch = Partial<z.infer<typeof details>>

export const replySchema = guest.omit({ id: true, createdAt: true })
export type ReplyInput = z.infer<typeof replySchema>

// Vérifie à la compilation que le schéma et le type métier restent alignés.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never
export const schemaMatchesType: Same<z.infer<typeof party>, Party> = true
