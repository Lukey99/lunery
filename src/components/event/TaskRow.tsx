'use client'

import { formatShort } from '@/domain/dates'
import { isLate } from '@/domain/party'
import type { Party, Task } from '@/domain/types'
import { useDevice } from '../device/DeviceContext'
import { useStore } from '../Store'
import { SwipeRow } from '../ui/SwipeRow'
import { useActions } from '../useActions'
import { TaskForm } from './forms'

export function TaskRow({
  party,
  task,
  undoable = false,
}: {
  party: Party
  task: Task
  /** Propose d'annuler quand la ligne disparaît une fois cochée. */
  undoable?: boolean
}) {
  const { today } = useStore()
  const { openSheet } = useDevice()
  const run = useActions()
  const late = isLate(task, today)
  const save = (item: Task) => ({ type: 'task.save', partyId: party.id, item }) as const

  return (
    <SwipeRow
      action="Supprimer"
      label={`Supprimer ${task.title}`}
      onAction={() =>
        run(
          { type: 'task.delete', partyId: party.id, itemId: task.id },
          { message: 'Tâche supprimée', undo: save(task) },
        )
      }
    >
      <div className={`row ${task.done ? 'is-done' : ''}`}>
        <label className="check">
          <input
            type="checkbox"
            checked={task.done}
            aria-label={task.title}
            onChange={(event) => {
              const done = event.target.checked
              run(
                save({ ...task, done }),
                undoable && done ? { message: 'Tâche terminée', undo: save(task) } : undefined,
              )
            }}
          />
        </label>
        <button
          className="row-main"
          onClick={() => openSheet('Modifier la tâche', <TaskForm party={party} task={task} />)}
        >
          <b>{task.title}</b>
          <br />
          <span className={`text-sm ${late ? 'alert' : 'muted'}`}>
            {late && 'En retard, '}
            {formatShort(task.dueDate)}
            {task.assignee && `, ${task.assignee}`}
          </span>
        </button>
      </div>
    </SwipeRow>
  )
}
