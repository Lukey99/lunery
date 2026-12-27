'use client'

import { useState, useTransition } from 'react'
import { getTheme, themeImage } from '@/domain/themes'
import type { Guest, PublicParty, Reply } from '@/domain/types'
import { reply } from '@/server/actions'
import { NavBar } from './device/NavBar'
import { Ticket } from './Ticket'
import { COMPANION_OPTIONS, readForm } from './ui/fields'
import { Photo } from './ui/Photo'
import { RadioSegments } from './ui/RadioSegments'

const THANKS: Record<Reply, string> = {
  yes: 'À bientôt',
  maybe: 'C’est noté',
  no: 'Dommage, à une prochaine',
}

export function Invitation({
  party,
  onReply,
}: {
  party: PublicParty
  onReply?: (guest: Guest) => void
}) {
  const [sent, setSent] = useState<Guest | null>(null)
  const [error, setError] = useState('')
  const [isSending, startSending] = useTransition()

  return (
    <>
      <NavBar title="Invitation" alwaysVisible />
      <div className="hero" style={{ height: 330 }}>
        <Photo src={themeImage(party.themeId)} />
        <p style={{ marginBottom: 6 }}>Tu es invité·e</p>
        <h1 style={{ overflowWrap: 'anywhere' }}>{party.title}</h1>
        <p className="text-sm" style={{ marginTop: 6 }}>
          Thème {getTheme(party.themeId).name}
        </p>
      </div>
      <div className="gutter">
        <Ticket party={party} />
        {sent ? (
          <div className="card" style={{ marginTop: 16, textAlign: 'center' }} role="status">
            <h2>
              {THANKS[sent.reply]}, {sent.name} !
            </h2>
            <p className="muted text-sm" style={{ margin: '8px 0 16px' }}>
              Ta réponse est arrivée chez l’organisateur.
            </p>
            <button className="button secondary" onClick={() => setSent(null)}>
              Répondre pour un autre invité
            </button>
          </div>
        ) : (
          <form
            style={{ marginTop: 20 }}
            onSubmit={(event) => {
              const { text, number } = readForm(event)
              startSending(async () => {
                const result = await reply(party.inviteToken, {
                  name: text('name'),
                  reply: text('reply'),
                  companions: number('companions'),
                  message: text('message'),
                }).catch(() => ({ ok: false as const, error: 'Connexion perdue. Réessaie.' }))
                if (!result.ok) return setError(result.error)
                setError('')
                setSent(result.guest)
                onReply?.(result.guest)
              })
            }}
          >
            <label className="field">
              Ton prénom
              <input
                className="input"
                name="name"
                required
                maxLength={40}
                autoComplete="given-name"
              />
            </label>
            <RadioSegments
              name="reply"
              label="Tu viens ?"
              options={{ yes: 'Je viens', maybe: 'Peut-être', no: 'Absent' }}
              defaultValue="yes"
            />
            <div className="grid-2">
              <label className="field">
                Accompagnants
                <select className="input" name="companions">
                  {COMPANION_OPTIONS.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                Un mot
                <input className="input" name="message" maxLength={120} autoComplete="off" />
              </label>
            </div>
            {error && (
              <p className="alert text-sm" role="alert">
                {error}
              </p>
            )}
            <button className="button" disabled={isSending}>
              {isSending ? 'Envoi…' : 'Répondre'}
            </button>
            <p className="muted text-xs">
              Ton prénom et ta réponse sont visibles par les organisateurs de la soirée.
            </p>
          </form>
        )}
      </div>
    </>
  )
}
