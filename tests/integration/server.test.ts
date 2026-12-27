import { PGlite } from '@electric-sql/pglite'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { Database } from '@/db/client'
import * as schema from '@/db/schema'
import { demoParties } from '@/domain/demo'
import type { ReplyInput } from '@/domain/mutations'
import { applyMutation, ForbiddenError } from '@/server/apply'
import { addReply, findInvitation } from '@/server/invitations'
import { insertParty } from '@/server/workspace'

let db: Database
const alice = crypto.randomUUID()
const bob = crypto.randomUUID()
const makeParty = () => demoParties('2026-12-27')[0]!
let party = makeParty()
const answer: ReplyInput = { name: 'Zoé', reply: 'yes', companions: 2, message: '' }

const guestsOf = (id: string) =>
  db.select().from(schema.guests).where(eq(schema.guests.partyId, id))
const tasksOf = (id: string) => db.select().from(schema.tasks).where(eq(schema.tasks.partyId, id))

beforeAll(async () => {
  const local = drizzle(new PGlite(), { schema, casing: 'snake_case' })
  await migrate(local, { migrationsFolder: 'drizzle' })
  db = local
})
beforeEach(async () => {
  await db.delete(schema.workspaces)
  await db.insert(schema.workspaces).values([{ id: alice }, { id: bob }])
  party = makeParty()
  await insertParty(db, alice, party)
})

describe('droits d’accès', () => {
  it('interdit de modifier ou supprimer la soirée d’un autre', async () => {
    const attempts = [
      { type: 'party.update', partyId: party.id, patch: { title: 'Piraté' } },
      { type: 'party.delete', partyId: party.id },
      { type: 'task.delete', partyId: party.id, itemId: party.tasks[0]!.id },
    ] as const
    for (const mutation of attempts)
      await expect(applyMutation(bob, mutation, db)).rejects.toThrow(ForbiddenError)
    const [row] = await db.select().from(schema.parties)
    expect(row?.title).toBe(party.title)
    expect(await tasksOf(party.id)).toHaveLength(party.tasks.length)
  })

  it('interdit de détourner une tâche en passant par sa propre soirée', async () => {
    const own = makeParty()
    await insertParty(db, bob, own)
    const stolen = { ...party.tasks[0]!, title: 'Piraté' }
    await expect(
      applyMutation(bob, { type: 'task.save', partyId: own.id, item: stolen }, db),
    ).rejects.toThrow(ForbiddenError)
    await applyMutation(bob, { type: 'task.delete', partyId: own.id, itemId: stolen.id }, db)
    expect((await tasksOf(party.id)).find(({ id }) => id === stolen.id)?.title).toBe(
      party.tasks[0]!.title,
    )
  })
})

describe('modifications', () => {
  it('supprime une soirée avec tout son contenu, puis la restaure', async () => {
    await applyMutation(alice, { type: 'party.delete', partyId: party.id }, db)
    expect(await guestsOf(party.id)).toHaveLength(0)
    await applyMutation(alice, { type: 'party.create', party }, db)
    expect(await guestsOf(party.id)).toHaveLength(party.guests.length)
  })
  it('met à jour un élément existant au lieu de le dupliquer', async () => {
    const item = { ...party.tasks[3]!, done: true }
    await applyMutation(alice, { type: 'task.save', partyId: party.id, item }, db)
    const rows = await tasksOf(party.id)
    expect(rows).toHaveLength(party.tasks.length)
    expect(rows.find(({ id }) => id === item.id)?.done).toBe(true)
  })
})

describe('invitations', () => {
  it('ne montre aux invités que les informations publiques', async () => {
    const invitation = await findInvitation(party.inviteToken, db)
    expect(Object.keys(invitation ?? {}).sort()).toEqual([
      'date',
      'dressCode',
      'inviteToken',
      'place',
      'themeId',
      'time',
      'title',
    ])
  })
  it('enregistre une réponse et ignore les accompagnants d’un absent', async () => {
    const result = await addReply(party.inviteToken, { ...answer, reply: 'no' }, db)
    expect(result).toMatchObject({ ok: true, guest: { name: 'Zoé', companions: 0 } })
  })
  it('désactive l’ancien lien quand il est renouvelé', async () => {
    const inviteToken = crypto.randomUUID()
    await applyMutation(
      alice,
      { type: 'party.update', partyId: party.id, patch: { inviteToken } },
      db,
    )
    expect(await findInvitation(party.inviteToken, db)).toBeNull()
    expect(await addReply(party.inviteToken, answer, db)).toMatchObject({ ok: false })
    expect(await findInvitation(inviteToken, db)).not.toBeNull()
  })
  it('refuse un identifiant invalide', async () => {
    expect(await findInvitation("' or 1=1 --", db)).toBeNull()
  })
  it('limite les envois répétés', async () => {
    await db.delete(schema.guests)
    const results = []
    for (let index = 0; index < 11; index++)
      results.push(await addReply(party.inviteToken, answer, db))
    expect(results.filter(({ ok }) => ok)).toHaveLength(10)
    expect(results.at(-1)?.ok).toBe(false)
  })
})
