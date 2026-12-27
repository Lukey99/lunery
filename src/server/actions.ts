'use server'

import { refresh } from 'next/cache'
import { mutationSchema, replySchema } from '@/domain/mutations'
import { applyMutation, ForbiddenError } from './apply'
import { addReply, type ReplyResult } from './invitations'
import { currentWorkspaceId, resetWorkspace } from './workspace'

// Une action serveur est une adresse publique : ses arguments sont toujours revalidés ici.

export type ActionResult = { ok: true } | { ok: false; error: string }

export async function mutate(input: unknown): Promise<ActionResult> {
  const workspaceId = await currentWorkspaceId()
  if (!workspaceId) return { ok: false, error: 'Ta session a expiré. Recharge la page.' }

  const parsed = mutationSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'Cette modification n’est pas valide.' }

  try {
    await applyMutation(workspaceId, parsed.data)
    return { ok: true }
  } catch (error) {
    if (error instanceof ForbiddenError) return { ok: false, error: error.message }
    console.error('mutate', parsed.data.type, error)
    return { ok: false, error: 'L’enregistrement a échoué. Réessaie.' }
  }
}

export async function reply(token: unknown, input: unknown): Promise<ReplyResult> {
  const parsed = replySchema.safeParse(input)
  if (typeof token !== 'string' || !parsed.success)
    return { ok: false, error: 'Vérifie ton prénom et ta réponse.' }
  try {
    return await addReply(token, parsed.data)
  } catch (error) {
    console.error('reply', error)
    return { ok: false, error: 'L’envoi a échoué. Réessaie.' }
  }
}

export async function resetDemo(): Promise<void> {
  const workspaceId = await currentWorkspaceId()
  if (workspaceId) await resetWorkspace(workspaceId)
  refresh()
}
