import { relations } from 'drizzle-orm'
import {
  bigint,
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import type { ExpenseCategory, Occasion, Reply, Review } from '@/domain/types'

export const workspaces = pgTable('workspaces', {
  id: uuid().primaryKey(),
  favorites: text().array().notNull().default([]),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
})

export const parties = pgTable(
  'parties',
  {
    id: uuid().primaryKey(),
    workspaceId: uuid()
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    inviteToken: uuid().notNull().unique(),
    title: text().notNull(),
    occasion: text().$type<Occasion>().notNull(),
    themeId: text().notNull(),
    date: date({ mode: 'string' }).notNull(),
    time: text().notNull(),
    place: text().notNull().default(''),
    dressCode: text().notNull().default(''),
    capacity: integer().notNull(),
    budget: integer().notNull(),
    organizers: text().array().notNull(),
    playlistUrl: text().notNull().default(''),
    keptIdeas: text().array().notNull().default([]),
    review: jsonb().$type<Review>(),
    lessons: jsonb().$type<Review>(),
  },
  (table) => [index('parties_workspace_idx').on(table.workspaceId)],
)

const item = () => ({
  id: uuid().primaryKey(),
  partyId: uuid()
    .notNull()
    .references(() => parties.id, { onDelete: 'cascade' }),
  createdAt: bigint({ mode: 'number' }).notNull(),
})

export const guests = pgTable(
  'guests',
  {
    ...item(),
    name: text().notNull(),
    reply: text().$type<Reply>().notNull(),
    companions: integer().notNull().default(0),
    message: text().notNull().default(''),
  },
  (table) => [index('guests_party_idx').on(table.partyId)],
)

export const tasks = pgTable(
  'tasks',
  {
    ...item(),
    title: text().notNull(),
    dueDate: date({ mode: 'string' }).notNull(),
    assignee: text().notNull().default(''),
    done: boolean().notNull().default(false),
  },
  (table) => [index('tasks_party_idx').on(table.partyId)],
)

export const expenses = pgTable(
  'expenses',
  {
    ...item(),
    label: text().notNull(),
    category: text().$type<ExpenseCategory>().notNull(),
    amount: integer().notNull(),
  },
  (table) => [index('expenses_party_idx').on(table.partyId)],
)

export const links = pgTable(
  'links',
  {
    ...item(),
    title: text().notNull(),
    url: text().notNull(),
    addedBy: text().notNull(),
  },
  (table) => [index('links_party_idx').on(table.partyId)],
)

export const partiesRelations = relations(parties, ({ many }) => ({
  guests: many(guests),
  tasks: many(tasks),
  expenses: many(expenses),
  links: many(links),
}))
const belongsToParty = <T extends typeof guests | typeof tasks | typeof expenses | typeof links>(
  table: T,
) =>
  relations(table, ({ one }) => ({
    party: one(parties, { fields: [table.partyId], references: [parties.id] }),
  }))
export const guestsRelations = belongsToParty(guests)
export const tasksRelations = belongsToParty(tasks)
export const expensesRelations = belongsToParty(expenses)
export const linksRelations = belongsToParty(links)
