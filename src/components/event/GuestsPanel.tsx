'use client'

import { formatLong } from '@/domain/dates'
import { REPLIES } from '@/domain/labels'
import { attendance, inviteMessage } from '@/domain/party'
import type { Party, Reply } from '@/domain/types'
import { useDevice } from '../device/DeviceContext'
import { SwipeRow } from '../ui/SwipeRow'
import { useActions } from '../useActions'
import { GuestForm } from './forms'

const REPLY_COLORS: Record<Reply, string> = {
  yes: 'var(--ok)',
  maybe: 'var(--amber)',
  no: 'var(--muted)',
}
const MAX_SEATS = 60

function Seats({ party }: { party: Party }) {
  const taken = (['yes', 'maybe'] as const).flatMap((reply) =>
    party.guests
      .filter((guest) => guest.reply === reply)
      .flatMap((guest) => [
        { key: guest.id, reply, text: guest.name.slice(0, 2) },
        ...Array.from({ length: guest.companions }, (_, index) => ({
          key: `${guest.id}-${index}`,
          reply,
          text: '+1',
        })),
      ]),
  )
  const free = Math.max(0, Math.min(MAX_SEATS, party.capacity) - taken.length)
  return (
    <div
      className="seats"
      role="img"
      aria-label={`${attendance(party)} places prises sur ${party.capacity}`}
    >
      {taken.slice(0, MAX_SEATS).map((seat) => (
        <span key={seat.key} className={`seat ${seat.reply}`}>
          {seat.text}
        </span>
      ))}
      {Array.from({ length: free }, (_, index) => (
        <span key={index} className="seat" />
      ))}
    </div>
  )
}

function InviteSheet({ party }: { party: Party }) {
  const { close, toast } = useDevice()
  const run = useActions()
  const url = `${location.origin}/i/${party.inviteToken}`

  const copy = () =>
    navigator.clipboard
      .writeText(inviteMessage(party, formatLong(party.date), url))
      .then(() => toast('Invitation copiée'))
      .catch(() => toast('La copie n’a pas fonctionné'))
  const share = () => {
    if (!navigator.share) return copy()
    // Une promesse rejetée signifie que la personne a fermé le menu de partage.
    return navigator.share({ title: party.title, text: 'Tu es invité·e !', url }).catch(() => {})
  }
  const renew = () => {
    run(
      {
        type: 'party.update',
        partyId: party.id,
        patch: { inviteToken: crypto.randomUUID() },
      },
      { message: 'Nouveau lien créé, l’ancien est désactivé' },
    )
    close()
  }

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <p className="muted" style={{ margin: '-8px 0 8px' }}>
        Toute personne qui a ce lien peut voir l’invitation et répondre, sans compte.
      </p>
      <button className="button" onClick={share}>
        Partager
      </button>
      <button className="button secondary" onClick={copy}>
        Copier le message
      </button>
      <a className="button secondary" href={url} target="_blank" rel="noopener">
        Voir comme un invité
      </a>
      <button className="button danger" onClick={renew}>
        Désactiver et créer un nouveau lien
      </button>
    </div>
  )
}

export function GuestsPanel({ party }: { party: Party }) {
  const { openSheet } = useDevice()
  const run = useActions()
  const coming = attendance(party)
  const waiting = party.guests.filter((guest) => guest.reply === 'maybe').length
  return (
    <>
      <div className="card">
        <h2>
          {coming} {coming > 1 ? 'places prises' : 'place prise'} sur {party.capacity}
        </h2>
        <Seats party={party} />
        <div className="text-xs muted" style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
          <span>
            <span className="dot" style={{ background: '#8a5cf6' }} />
            Vient
          </span>
          <span>
            <span className="dot" style={{ background: 'var(--amber)' }} />
            Hésite
          </span>
          <span>
            <span className="dot" style={{ background: '#5a5e6a' }} />
            Libre
          </span>
        </div>
      </div>
      <button
        className="button"
        style={{ marginTop: 14 }}
        onClick={() => openSheet('Inviter', <InviteSheet party={party} />)}
      >
        Inviter
      </button>
      <div className="section">
        <div className="section-head">
          <h2>Réponses</h2>
          {waiting > 0 && <span className="muted text-sm">{waiting} en attente</span>}
        </div>
        {party.guests.length ? (
          <div className="list">
            {party.guests.map((guest) => (
              <SwipeRow
                key={guest.id}
                action="Retirer"
                label={`Retirer ${guest.name}`}
                onAction={() =>
                  run(
                    { type: 'guest.delete', partyId: party.id, itemId: guest.id },
                    {
                      message: 'Invité retiré',
                      undo: { type: 'guest.save', partyId: party.id, item: guest },
                    },
                  )
                }
              >
                <button
                  className="row"
                  onClick={() => openSheet(guest.name, <GuestForm party={party} guest={guest} />)}
                >
                  <div>
                    <b>{guest.name}</b>
                    {guest.companions > 0 && (
                      <span className="muted text-sm"> + {guest.companions}</span>
                    )}
                    {guest.message && (
                      <>
                        <br />
                        <span className="muted text-sm">{guest.message}</span>
                      </>
                    )}
                  </div>
                  <span className="text-sm" style={{ color: REPLY_COLORS[guest.reply] }}>
                    {REPLIES[guest.reply]}
                  </span>
                </button>
              </SwipeRow>
            ))}
          </div>
        ) : (
          <p className="muted">Partage l’invitation pour recevoir les premières réponses.</p>
        )}
      </div>
    </>
  )
}
