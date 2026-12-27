'use client'

import { EXPENSE_CATEGORIES, keysOf, REPLIES } from '@/domain/labels'
import type { Expense, ExpenseCategory, Guest, Party, Reply, Task } from '@/domain/types'
import { useDevice } from '../device/DeviceContext'
import { useStore } from '../Store'
import { COMPANION_OPTIONS, readForm } from '../ui/fields'
import { RadioSegments } from '../ui/RadioSegments'
import { useActions } from '../useActions'

const fresh = () => ({ id: crypto.randomUUID(), createdAt: Date.now() })

export function PartyForm({ party }: { party: Party }) {
  const run = useActions()
  const { close } = useDevice()
  return (
    <form
      onSubmit={(event) => {
        const { text, number } = readForm(event)
        run(
          {
            type: 'party.update',
            partyId: party.id,
            patch: {
              title: text('title') || party.title,
              date: text('date'),
              time: text('time'),
              capacity: number('capacity'),
              budget: Math.round(number('budget') * 100),
              place: text('place'),
              dressCode: text('dressCode'),
            },
          },
          { message: 'Soirée modifiée' },
        )
        close()
      }}
    >
      <label className="field">
        Nom
        <input className="input" name="title" required maxLength={60} defaultValue={party.title} />
      </label>
      <div className="grid-2">
        <label className="field">
          Date
          <input className="input" name="date" type="date" required defaultValue={party.date} />
        </label>
        <label className="field">
          Heure
          <input className="input" name="time" type="time" required defaultValue={party.time} />
        </label>
        <label className="field">
          Personnes
          <input
            className="input"
            name="capacity"
            type="number"
            min={2}
            max={100}
            required
            defaultValue={party.capacity}
          />
        </label>
        <label className="field">
          Budget (€)
          <input
            className="input"
            name="budget"
            type="number"
            min={0}
            max={10000}
            step="0.01"
            required
            defaultValue={party.budget / 100}
          />
        </label>
      </div>
      <label className="field">
        Lieu
        <input className="input" name="place" maxLength={80} defaultValue={party.place} />
      </label>
      <label className="field">
        Tenue
        <input className="input" name="dressCode" maxLength={80} defaultValue={party.dressCode} />
      </label>
      <button className="button">Enregistrer</button>
    </form>
  )
}

export function TaskForm({ party, task }: { party: Party; task?: Task }) {
  const run = useActions()
  const { today } = useStore()
  const { close } = useDevice()
  return (
    <form
      onSubmit={(event) => {
        const { text } = readForm(event)
        const item: Task = {
          ...(task ?? { ...fresh(), done: false }),
          title: text('title'),
          dueDate: text('dueDate'),
          assignee: text('assignee'),
        }
        if (!item.title) return
        run({ type: 'task.save', partyId: party.id, item })
        close()
      }}
    >
      <label className="field">
        Tâche
        <input className="input" name="title" required maxLength={80} defaultValue={task?.title} />
      </label>
      <div className="grid-2">
        <label className="field">
          Pour le
          <input
            className="input"
            name="dueDate"
            type="date"
            required
            defaultValue={task?.dueDate ?? (party.date >= today ? party.date : today)}
          />
        </label>
        <label className="field">
          Responsable
          <select className="input" name="assignee" defaultValue={task?.assignee ?? ''}>
            <option value="">Personne</option>
            {party.organizers.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <button className="button">{task ? 'Enregistrer' : 'Ajouter'}</button>
      {task && (
        <button
          type="button"
          className="button danger"
          onClick={() => {
            run(
              { type: 'task.delete', partyId: party.id, itemId: task.id },
              {
                message: 'Tâche supprimée',
                undo: { type: 'task.save', partyId: party.id, item: task },
              },
            )
            close()
          }}
        >
          Supprimer la tâche
        </button>
      )}
    </form>
  )
}

export function ExpenseForm({ party, expense }: { party: Party; expense?: Expense }) {
  const run = useActions()
  const { close } = useDevice()
  return (
    <form
      onSubmit={(event) => {
        const { text, number } = readForm(event)
        const item: Expense = {
          ...(expense ?? fresh()),
          label: text('label'),
          category: text('category') as ExpenseCategory,
          amount: Math.round(number('amount') * 100),
        }
        if (!item.label) return
        run({ type: 'expense.save', partyId: party.id, item })
        close()
      }}
    >
      <label className="field">
        Libellé
        <input
          className="input"
          name="label"
          required
          maxLength={60}
          defaultValue={expense?.label}
        />
      </label>
      <div className="grid-2">
        <label className="field">
          Montant (€)
          <input
            className="input"
            name="amount"
            type="number"
            inputMode="decimal"
            min="0.01"
            max="10000"
            step="0.01"
            required
            defaultValue={expense && expense.amount / 100}
          />
        </label>
        <label className="field">
          Catégorie
          <select className="input" name="category" defaultValue={expense?.category}>
            {keysOf(EXPENSE_CATEGORIES).map((value) => (
              <option key={value} value={value}>
                {EXPENSE_CATEGORIES[value].label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button className="button">{expense ? 'Enregistrer' : 'Ajouter'}</button>
      {expense && (
        <button
          type="button"
          className="button danger"
          onClick={() => {
            run(
              { type: 'expense.delete', partyId: party.id, itemId: expense.id },
              {
                message: 'Dépense supprimée',
                undo: { type: 'expense.save', partyId: party.id, item: expense },
              },
            )
            close()
          }}
        >
          Supprimer la dépense
        </button>
      )}
    </form>
  )
}

export function GuestForm({ party, guest }: { party: Party; guest: Guest }) {
  const run = useActions()
  const { close } = useDevice()
  return (
    <form
      onSubmit={(event) => {
        const { text, number } = readForm(event)
        const reply = text('reply') as Reply
        run({
          type: 'guest.save',
          partyId: party.id,
          item: { ...guest, reply, companions: reply === 'no' ? 0 : number('companions') },
        })
        close()
      }}
    >
      <RadioSegments name="reply" label="Réponse" options={REPLIES} defaultValue={guest.reply} />
      <label className="field">
        Accompagnants
        <select className="input" name="companions" defaultValue={guest.companions}>
          {COMPANION_OPTIONS.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
      <button className="button">Enregistrer</button>
      <button
        type="button"
        className="button danger"
        onClick={() => {
          run(
            { type: 'guest.delete', partyId: party.id, itemId: guest.id },
            {
              message: 'Invité retiré',
              undo: { type: 'guest.save', partyId: party.id, item: guest },
            },
          )
          close()
        }}
      >
        Retirer de la liste
      </button>
    </form>
  )
}

export function OrganizerForm({ party }: { party: Party }) {
  const run = useActions()
  const { close, toast } = useDevice()
  return (
    <form
      onSubmit={(event) => {
        const name = readForm(event).text('name')
        if (!name || party.organizers.includes(name)) return toast('Cette personne organise déjà')
        run({
          type: 'party.update',
          partyId: party.id,
          patch: { organizers: [...party.organizers, name] },
        })
        close()
      }}
    >
      <label className="field">
        Prénom
        <input className="input" name="name" required maxLength={30} />
      </label>
      <button className="button">Ajouter</button>
    </form>
  )
}

const HTTPS_FIELD = {
  type: 'url',
  pattern: 'https://.*',
  title: 'Un lien qui commence par https://',
  placeholder: 'https://',
  maxLength: 500,
} as const

export function PlaylistForm({ party }: { party: Party }) {
  const run = useActions()
  const { close } = useDevice()
  return (
    <form
      onSubmit={(event) => {
        run({
          type: 'party.update',
          partyId: party.id,
          patch: { playlistUrl: readForm(event).text('url') },
        })
        close()
      }}
    >
      <label className="field">
        Lien
        <input className="input" name="url" defaultValue={party.playlistUrl} {...HTTPS_FIELD} />
      </label>
      <button className="button">Enregistrer</button>
    </form>
  )
}

export function LinkForm({ party }: { party: Party }) {
  const run = useActions()
  const { close } = useDevice()
  return (
    <form
      onSubmit={(event) => {
        const { text } = readForm(event)
        run(
          {
            type: 'link.save',
            partyId: party.id,
            item: {
              ...fresh(),
              url: text('url'),
              title: text('title') || 'Inspiration',
              addedBy: party.organizers[0] ?? 'Moi',
            },
          },
          { message: 'Lien ajouté' },
        )
        close()
      }}
    >
      <label className="field">
        Lien TikTok, Instagram ou Pinterest
        <input className="input" name="url" required {...HTTPS_FIELD} />
      </label>
      <label className="field">
        Titre
        <input
          className="input"
          name="title"
          required
          maxLength={70}
          placeholder="Idée pour la déco"
        />
      </label>
      <button className="button">Ajouter</button>
    </form>
  )
}
