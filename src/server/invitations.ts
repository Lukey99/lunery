import 'server-only'
import { and, count, eq, gt } from 'drizzle-orm'
import { getDb, type Database } from '@/db/client'
import { guests, parties } from '@/db/schema'
import type { ReplyInput } from '@/domain/mutations'
import type { Guest, PublicParty } from '@/domain/types'
import { isWorkspaceId } from '@/workspace-cookie'

const MAX_GUESTS = 100
const MAX_PER_MINUTE = 10

/** Ne lit que les colonnes publiques : ni budget, ni tâches, ni autres réponses. */
export async function findInvitation(
  token: string,
  database?: Database,
): Promise<PublicParty | null> {
  if (!isWorkspaceId(token)) return null
  const db = database ?? (await getDb())
  const [party] = await db
    .select({
      inviteToken: parties.inviteToken,
      title: parties.title,
      themeId: parties.themeId,
      date: parties.date,
      time: parties.time,
      place: parties.place,
      dressCode: parties.dressCode,
    })
    .from(parties)
    .where(eq(parties.inviteToken, token))
  return party ?? null
}

export type ReplyResult = { ok: true; guest: Guest } | { ok: false; error: string }

export async function addReply(
  token: string,
  input: ReplyInput,
  database?: Database,
): Promise<ReplyResult> {
  if (!isWorkspaceId(token)) return { ok: false, error: 'Cette invitation n’existe plus.' }
  const db = database ?? (await getDb())
  return db.transaction(async (tx): Promise<ReplyResult> => {
    // Le verrou sur la soirée évite que deux envois simultanés dépassent les limites.
    const [party] = await tx
      .select({ id: parties.id })
      .from(parties)
      .where(eq(parties.inviteToken, token))
      .for('update')
    if (!party) return { ok: false, error: 'Cette invitation n’existe plus.' }

    const now = Date.now()
    const total = await tx
      .select({ value: count() })
      .from(guests)
      .where(eq(guests.partyId, party.id))
    if ((total[0]?.value ?? 0) >= MAX_GUESTS)
      return { ok: false, error: 'Cette soirée n’accepte plus de réponses.' }
    const recent = await tx
      .select({ value: count() })
      .from(guests)
      .where(and(eq(guests.partyId, party.id), gt(guests.createdAt, now - 60_000)))
    if ((recent[0]?.value ?? 0) >= MAX_PER_MINUTE)
      return {
        ok: false,
        error: 'Trop de réponses en même temps. Réessaie dans une minute.',
      }

    const guest: Guest = {
      ...input,
      companions: input.reply === 'no' ? 0 : input.companions,
      id: crypto.randomUUID(),
      createdAt: now,
    }
    await tx.insert(guests).values({ ...guest, partyId: party.id })
    return { ok: true, guest }
  })
}
