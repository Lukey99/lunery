'use client'

import { formatMoney } from '@/domain/format'
import { EXPENSE_CATEGORIES, keysOf } from '@/domain/labels'
import { spent } from '@/domain/party'
import type { Party } from '@/domain/types'
import { useDevice } from '../device/DeviceContext'
import { SwipeRow } from '../ui/SwipeRow'
import { useActions } from '../useActions'
import { ExpenseForm } from './forms'

export function BudgetPanel({ party }: { party: Party }) {
  const { openSheet } = useDevice()
  const run = useActions()
  const total = spent(party)
  const left = party.budget - total
  const categories = keysOf(EXPENSE_CATEGORIES)
    .map((key) => ({
      ...EXPENSE_CATEGORIES[key],
      amount: party.expenses
        .filter((expense) => expense.category === key)
        .reduce((sum, expense) => sum + expense.amount, 0),
    }))
    .filter(({ amount }) => amount > 0)

  return (
    <>
      <div className="card">
        <p className="muted">{left < 0 ? 'Budget dépassé de' : 'Il te reste'}</p>
        <p className={`display ${left < 0 ? 'alert' : ''}`} style={{ fontSize: 44, marginTop: 4 }}>
          {formatMoney(Math.abs(left))}
        </p>
        <div className="meter" aria-hidden="true">
          {categories.map(({ label, color, amount }) => (
            <i
              key={label}
              style={{
                background: color,
                width: `${(amount / Math.max(party.budget, total)) * 100}%`,
              }}
            />
          ))}
        </div>
        {categories.map(({ label, color, amount }) => (
          <div
            key={label}
            className="text-sm"
            style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}
          >
            <span>
              <span className="dot" style={{ background: color }} />
              {label}
            </span>
            <span>{formatMoney(amount)}</span>
          </div>
        ))}
        <p className="muted text-sm" style={{ marginTop: 8 }}>
          {formatMoney(total)} dépensés sur {formatMoney(party.budget)}
        </p>
      </div>
      <div className="section">
        <div className="section-head">
          <h2>Dépenses</h2>
          <button onClick={() => openSheet('Nouvelle dépense', <ExpenseForm party={party} />)}>
            Ajouter
          </button>
        </div>
        {party.expenses.length ? (
          <div className="list">
            {party.expenses.map((expense) => (
              <SwipeRow
                key={expense.id}
                action="Supprimer"
                label={`Supprimer ${expense.label}`}
                onAction={() =>
                  run(
                    { type: 'expense.delete', partyId: party.id, itemId: expense.id },
                    {
                      message: 'Dépense supprimée',
                      undo: { type: 'expense.save', partyId: party.id, item: expense },
                    },
                  )
                }
              >
                <button
                  className="row"
                  onClick={() =>
                    openSheet(
                      'Modifier la dépense',
                      <ExpenseForm party={party} expense={expense} />,
                    )
                  }
                >
                  <div>
                    <b>{expense.label}</b>
                    <br />
                    <span className="muted text-sm">
                      {EXPENSE_CATEGORIES[expense.category].label}
                    </span>
                  </div>
                  <span>{formatMoney(expense.amount)}</span>
                </button>
              </SwipeRow>
            ))}
          </div>
        ) : (
          <p className="muted">Aucune dépense pour l’instant.</p>
        )}
      </div>
    </>
  )
}
