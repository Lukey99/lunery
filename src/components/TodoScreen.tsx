'use client'

import { formatRelative } from '@/domain/dates'
import { plural } from '@/domain/format'
import { sortTasks, upcoming } from '@/domain/party'
import { NavBar } from './device/NavBar'
import { TaskRow } from './event/TaskRow'
import { useStore } from './Store'

export function TodoScreen() {
  const { parties, today } = useStore()
  const groups = upcoming(parties, today)
    .map((party) => ({ party, tasks: sortTasks(party.tasks).filter((task) => !task.done) }))
    .filter(({ tasks }) => tasks.length > 0)
  const total = groups.reduce((sum, { tasks }) => sum + tasks.length, 0)

  return (
    <>
      <NavBar title="À faire" />
      <div className="gutter" style={{ marginTop: -46 }}>
        <h1>À faire</h1>
        <p className="muted" style={{ marginTop: 4 }}>
          {total
            ? `${plural(total, 'tâche')} pour ${plural(groups.length, 'soirée')}`
            : 'Tout est prêt'}
        </p>
        {groups.map(({ party, tasks }) => (
          <div key={party.id} className="section">
            <div className="section-head">
              <h2>{party.title}</h2>
              <span className="muted text-sm">{formatRelative(party.date, today)}</span>
            </div>
            <div className="list">
              {tasks.map((task) => (
                <TaskRow key={task.id} party={party} task={task} undoable />
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
