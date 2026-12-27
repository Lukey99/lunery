'use client'

import { useState } from 'react'
import { parseLink } from '@/domain/embeds'
import type { Party, SharedLink } from '@/domain/types'
import { useDevice } from '../device/DeviceContext'
import { useActions } from '../useActions'
import { useAddTask } from './hooks'

export function LinkSheet({ party, link }: { party: Party; link: SharedLink }) {
  const { close } = useDevice()
  const run = useActions()
  const addTask = useAddTask()
  const { source, embedUrl } = parseLink(link.url)
  // Le lecteur dépose des traceurs : il n'est chargé qu'après un geste explicite.
  const [showPlayer, setShowPlayer] = useState(false)

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <p className="muted" style={{ margin: '-10px 0 8px' }}>
        {source}, ajouté par {link.addedBy}
      </p>
      {embedUrl && showPlayer && (
        <iframe
          src={embedUrl}
          title={link.title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation"
          style={{ width: '100%', height: 480, border: 0, borderRadius: 18, background: '#000' }}
        />
      )}
      {embedUrl && !showPlayer && (
        <>
          <button className="button" onClick={() => setShowPlayer(true)}>
            Voir ici
          </button>
          <p className="muted text-xs">
            En affichant ce contenu, tu acceptes que {source} puisse déposer des traceurs.
          </p>
        </>
      )}
      <a
        className={`button ${embedUrl ? 'secondary' : ''}`}
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        Ouvrir le lien
      </a>
      <button
        className="button secondary"
        onClick={() => {
          addTask(party, link.title)
          close()
        }}
      >
        Ajouter aux tâches
      </button>
      <button
        className="button danger"
        onClick={() => {
          run(
            { type: 'link.delete', partyId: party.id, itemId: link.id },
            {
              message: 'Lien retiré',
              undo: { type: 'link.save', partyId: party.id, item: link },
            },
          )
          close()
        }}
      >
        Retirer
      </button>
    </div>
  )
}
