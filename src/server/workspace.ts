import 'server-only'
import { asc, eq } from 'drizzle-orm'
import type { AnyPgColumn } from 'drizzle-orm/pg-core'
import { cookies } from 'next/headers'
import { cache } from 'react'
import { getDb, type Database } from '@/db/client'
import { expenses, guests, links, parties, tasks, workspaces } from '@/db/schema'
import { todayIn } from '@/domain/dates'
import { demoParties } from '@/domain/demo'
import type { Workspace } from '@/domain/reducer'
import type { Party } from '@/domain/types'
import { WORKSPACE_COOKIE, isWorkspaceId } from '@/workspace-cookie'

export async function currentWorkspaceId(): Promise<string | null> {
  const value = (await cookies()).get(WORKSPACE_COOKIE)?.value
  return isWorkspaceId(value) ? value : null
}

export async function insertParty(db: Database, workspaceId: string, party: Party) {
  const { guests: g, tasks: t, expenses: e, links: l, ...details } = party
  await db.insert(parties).values({ ...details, workspaceId })
  const attach = <T>(items: T[]) => items.map((item) => ({ ...item, partyId: party.id }))
  if (g.length) await db.insert(guests).values(attach(g))
  if (t.length) await db.insert(tasks).values(attach(t))
  if (e.length) await db.insert(expenses).values(attach(e))
  if (l.length) await db.insert(links).values(attach(l))
}

export async function resetWorkspace(workspaceId: string) {
  const db = await getDb()
  await db.transaction(async (tx) => {
    await tx.delete(workspaces).where(eq(workspaces.id, workspaceId))
    await tx.insert(workspaces).values({ id: workspaceId })
    for (const party of demoParties(todayIn())) await insertParty(tx, workspaceId, party)
  })
}

/** Première visite : l'espace est créé avec les soirées de démonstration. */
async function ensureWorkspace(db: Database, workspaceId: string) {
  await db.transaction(async (tx) => {
    const created = await tx
      .insert(workspaces)
      .values({ id: workspaceId })
      .onConflictDoNothing()
      .returning({ id: workspaces.id })
    if (!created.length) return
    for (const party of demoParties(todayIn())) await insertParty(tx, workspaceId, party)
  })
}

const byCreation = {
  orderBy: (table: { createdAt: AnyPgColumn }) => asc(table.createdAt),
}

export const loadWorkspace = cache(async (): Promise<Workspace> => {
  const workspaceId = await currentWorkspaceId()
  if (!workspaceId) return { parties: [], favorites: [] }
  const db = await getDb()
  await ensureWorkspace(db, workspaceId)

  const [workspace, rows] = await Promise.all([
    db.query.workspaces.findFirst({ where: eq(workspaces.id, workspaceId) }),
    db.query.parties.findMany({
      where: eq(parties.workspaceId, workspaceId),
      columns: { workspaceId: false },
      with: {
        guests: { ...byCreation, columns: { partyId: false } },
        tasks: { ...byCreation, columns: { partyId: false } },
        expenses: { ...byCreation, columns: { partyId: false } },
        links: { ...byCreation, columns: { partyId: false } },
      },
    }),
  ])
  return { parties: rows, favorites: workspace?.favorites ?? [] }
})
