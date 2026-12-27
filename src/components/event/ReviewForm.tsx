'use client'

import { useState } from 'react'
import type { Party } from '@/domain/types'
import { readForm } from '../ui/fields'
import { Icon } from '../ui/Icon'
import { useActions } from '../useActions'

export function ReviewForm({ party, onDuplicate }: { party: Party; onDuplicate: () => void }) {
  const run = useActions()
  const [rating, setRating] = useState(party.review?.rating ?? 0)
  return (
    <form
      className="card"
      style={{ marginBottom: 14 }}
      onSubmit={(event) => {
        const { text } = readForm(event)
        run(
          {
            type: 'party.update',
            partyId: party.id,
            patch: { review: { rating, keep: text('keep'), improve: text('improve') } },
          },
          { message: 'Bilan enregistré' },
        )
      }}
    >
      <h2>Alors, cette soirée ?</h2>
      <div className="stars" role="radiogroup" aria-label="Note sur 5">
        {[1, 2, 3, 4, 5].map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="rating"
              checked={rating === value}
              aria-label={`${value} sur 5`}
              onChange={() => setRating(value)}
            />
            <Icon name="star" className={value <= rating ? 'is-on' : ''} />
          </label>
        ))}
      </div>
      <label className="field">
        À garder
        <textarea className="input" name="keep" maxLength={400} defaultValue={party.review?.keep} />
      </label>
      <label className="field">
        À améliorer
        <textarea
          className="input"
          name="improve"
          maxLength={400}
          defaultValue={party.review?.improve}
        />
      </label>
      <button className="button">Enregistrer</button>
      <button type="button" className="button secondary" onClick={onDuplicate}>
        Refaire cette soirée
      </button>
    </form>
  )
}
