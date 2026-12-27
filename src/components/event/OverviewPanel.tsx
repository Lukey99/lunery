'use client'

import { isPast, sortTasks } from '@/domain/party'
import { getTheme } from '@/domain/themes'
import type { Party } from '@/domain/types'
import { useDevice } from '../device/DeviceContext'
import { useStore } from '../Store'
import { Ticket } from '../Ticket'
import { Icon } from '../ui/Icon'
import { useActions } from '../useActions'
import { OrganizerForm, PlaylistForm } from './forms'
import { ReviewForm } from './ReviewForm'
import { Rings } from './Rings'
import { TaskRow } from './TaskRow'

function Organizers({ party }: { party: Party }) {
  const { openSheet } = useDevice()
  const run = useActions()
  const remove = (name: string) =>
    run(
      {
        type: 'party.update',
        partyId: party.id,
        patch: { organizers: party.organizers.filter((value) => value !== name) },
      },
      {
        message: `${name} n’organise plus`,
        undo: {
          type: 'party.update',
          partyId: party.id,
          patch: { organizers: party.organizers },
        },
      },
    )
  return (
    <div className="section">
      <div className="section-head">
        <h2>Organisateurs</h2>
        <button
          onClick={() => openSheet('Ajouter un organisateur', <OrganizerForm party={party} />)}
        >
          Ajouter
        </button>
      </div>
      <div className="list">
        {party.organizers.map((name, index) => (
          <div key={name} className="row">
            <div>{name}</div>
            {index === 0 ? (
              <span className="muted text-sm">Créateur</span>
            ) : (
              <button
                className="accent text-sm"
                style={{ minHeight: 44 }}
                aria-label={`Retirer ${name}`}
                onClick={() => remove(name)}
              >
                Retirer
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function Music({ party }: { party: Party }) {
  const { openSheet } = useDevice()
  return (
    <div className="section">
      <h2 style={{ marginBottom: 12 }}>Musique</h2>
      <div className="list">
        <div className="row">
          <div>{getTheme(party.themeId).music}</div>
        </div>
        {party.playlistUrl && (
          <a className="row" href={party.playlistUrl} target="_blank" rel="noopener noreferrer">
            <div>Ouvrir la playlist</div>
            <Icon name="arrow" />
          </a>
        )}
        <button
          className="row accent"
          onClick={() => openSheet('Playlist', <PlaylistForm party={party} />)}
        >
          <div>{party.playlistUrl ? 'Changer' : 'Ajouter'} le lien de la playlist</div>
        </button>
      </div>
    </div>
  )
}

export function OverviewPanel({ party, onDuplicate }: { party: Party; onDuplicate: () => void }) {
  const { today } = useStore()
  const next = sortTasks(party.tasks)
    .filter((task) => !task.done)
    .slice(0, 3)
  return (
    <>
      {isPast(party, today) && <ReviewForm party={party} onDuplicate={onDuplicate} />}
      {party.lessons && (
        <div className="card" style={{ marginBottom: 14 }}>
          <h3>À retenir de la dernière fois</h3>
          <p className="muted text-sm" style={{ marginTop: 8 }}>
            À garder : {party.lessons.keep || 'rien de noté'}
            <br />À améliorer : {party.lessons.improve || 'rien de noté'}
          </p>
        </div>
      )}
      <Rings party={party} />
      <div style={{ marginTop: 14 }}>
        <Ticket party={party} />
      </div>
      {next.length > 0 && (
        <div className="section">
          <div className="section-head">
            <h2>La suite</h2>
          </div>
          <div className="list">
            {next.map((task) => (
              <TaskRow key={task.id} party={party} task={task} />
            ))}
          </div>
        </div>
      )}
      <Music party={party} />
      <Organizers party={party} />
    </>
  )
}
