'use client'

import { useState } from 'react'
import { doneCount, isPast, sortTasks, suggestionsFor } from '@/domain/party'
import { getTheme } from '@/domain/themes'
import type { Party } from '@/domain/types'
import { useDevice } from '../device/DeviceContext'
import { useStore } from '../Store'
import { Icon } from '../ui/Icon'
import { TaskForm } from './forms'
import { useAddTask } from './hooks'
import { TaskRow } from './TaskRow'

type Group = keyof ReturnType<typeof suggestionsFor>

function Suggestions({ party }: { party: Party }) {
  const [group, setGroup] = useState<Group>('Déco')
  const addTask = useAddTask()
  const groups = suggestionsFor(party)
  return (
    <div className="section">
      <h2>Suggestions</h2>
      <p className="muted text-sm" style={{ margin: '4px 0 14px' }}>
        Pour le thème {getTheme(party.themeId).name}. Touche + pour en faire une tâche.
      </p>
      <div
        className="segmented"
        role="group"
        aria-label="Type de suggestion"
        style={{ marginBottom: 12 }}
      >
        {(Object.keys(groups) as Group[]).map((name) => (
          <button key={name} aria-pressed={name === group} onClick={() => setGroup(name)}>
            {name}
          </button>
        ))}
      </div>
      {groups[group].length ? (
        <div className="list">
          {groups[group].map((title) => (
            <div key={title} className="row">
              <div>{title}</div>
              <button
                className="row-action"
                aria-label={`Ajouter « ${title} » aux tâches`}
                onClick={() => addTask(party, title)}
              >
                <Icon name="plus" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card muted">Tout est déjà dans tes tâches.</div>
      )}
    </div>
  )
}

export function TasksPanel({ party }: { party: Party }) {
  const { openSheet } = useDevice()
  const { today } = useStore()
  return (
    <>
      <div className="section-head">
        <h2>
          {doneCount(party)} sur {party.tasks.length} terminées
        </h2>
        <button onClick={() => openSheet('Nouvelle tâche', <TaskForm party={party} />)}>
          Ajouter
        </button>
      </div>
      {party.tasks.length ? (
        <div className="list">
          {sortTasks(party.tasks).map((task) => (
            <TaskRow key={task.id} party={party} task={task} />
          ))}
        </div>
      ) : (
        <p className="muted">Aucune tâche pour l’instant.</p>
      )}
      {!isPast(party, today) && <Suggestions party={party} />}
    </>
  )
}
