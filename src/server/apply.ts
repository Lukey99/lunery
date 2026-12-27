import 'server-only'
import { and, count, eq } from 'drizzle-orm'
import { getDb, type Database } from '@/db/client'
import { expenses, guests, links, parties, tasks, workspaces } from '@/db/schema'
import type { Mutation } from '@/domain/mutations'
import { insertParty } from './workspace'

const MAX_PARTIES = 50
const MAX_ITEMS = 200

export class ForbiddenError extends Error {}

/** Écrit une modification déjà validée, uniquement dans l'espace du visiteur. */
export async function applyMutation(workspaceId: string, mutation: Mutation, database?: Database) {
  const db = database ?? (await getDb())
  await db.transaction(async (tx) => {
    if (mutation.type === 'favorites.set') {
      await tx
        .update(workspaces)
        .set({ favorites: mutation.themeIds })
        .where(eq(workspaces.id, workspaceId))
      return
    }
    if (mutation.type === 'party.create') {
      const [row] = await tx
        .select({ total: count() })
        .from(parties)
        .where(eq(parties.workspaceId, workspaceId))
      if ((row?.total ?? 0) >= MAX_PARTIES) throw new ForbiddenError('Trop de soirées')
      await insertParty(tx, workspaceId, mutation.party)
      return
    }

    // Contrôle d'accès commun à tout le reste : la soirée appartient-elle au visiteur ?
    const { partyId } = mutation
    const [owned] = await tx
      .select({ id: parties.id })
      .from(parties)
      .where(and(eq(parties.id, partyId), eq(parties.workspaceId, workspaceId)))
    if (!owned) throw new ForbiddenError('Soirée introuvable')

    const save = async (
      table: typeof guests | typeof tasks | typeof expenses | typeof links,
      item: { id: string },
    ) => {
      const [row] = await tx
        .select({ total: count() })
        .from(table)
        .where(eq(table.partyId, partyId))
      if ((row?.total ?? 0) >= MAX_ITEMS) throw new ForbiddenError('Trop d’éléments')
      const written = await tx
        .insert(table)
        .values({ ...item, partyId } as never)
        // setWhere : impossible de modifier l'élément d'une autre soirée en devinant son id.
        .onConflictDoUpdate({
          target: table.id,
          set: item,
          setWhere: eq(table.partyId, partyId),
        })
        .returning({ id: table.id })
      if (!written.length) throw new ForbiddenError('Élément introuvable')
    }
    const remove = (
      table: typeof guests | typeof tasks | typeof expenses | typeof links,
      itemId: string,
    ) => tx.delete(table).where(and(eq(table.id, itemId), eq(table.partyId, partyId)))

    switch (mutation.type) {
      case 'party.update':
        if (Object.keys(mutation.patch).length)
          await tx.update(parties).set(mutation.patch).where(eq(parties.id, partyId))
        return
      case 'party.delete':
        await tx.delete(parties).where(eq(parties.id, partyId))
        return
      case 'guest.save':
        return save(guests, mutation.item)
      case 'task.save':
        return save(tasks, mutation.item)
      case 'expense.save':
        return save(expenses, mutation.item)
      case 'link.save':
        return save(links, mutation.item)
      case 'guest.delete':
        await remove(guests, mutation.itemId)
        return
      case 'task.delete':
        await remove(tasks, mutation.itemId)
        return
      case 'expense.delete':
        await remove(expenses, mutation.itemId)
        return
      case 'link.delete':
        await remove(links, mutation.itemId)
        return
    }
  })
}
