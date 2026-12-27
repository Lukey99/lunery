'use client'

import { addDays, daysBetween } from '@/domain/dates'
import type { Party, Task } from '@/domain/types'
import { useStore } from '../Store'
import { useActions } from '../useActions'

export function useAddTask() {
  const { today } = useStore()
  const run = useActions()
  return (party: Party, title: string) => {
    const item: Task = {
      id: crypto.randomUUID(),
      title,
      dueDate: daysBetween(today, party.date) > 1 ? addDays(party.date, -1) : today,
      assignee: '',
      done: false,
      createdAt: Date.now(),
    }
    run(
      { type: 'task.save', partyId: party.id, item },
      {
        message: 'Ajouté aux tâches',
        undo: { type: 'task.delete', partyId: party.id, itemId: item.id },
      },
    )
  }
}

export function useKeepIdea() {
  const run = useActions()
  return (party: Party, ideaId: string) =>
    run({
      type: 'party.update',
      partyId: party.id,
      patch: {
        keptIdeas: party.keptIdeas.includes(ideaId)
          ? party.keptIdeas.filter((id) => id !== ideaId)
          : [...party.keptIdeas, ideaId],
      },
    })
}
