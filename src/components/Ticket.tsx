import { dateParts } from '@/domain/dates'
import type { PublicParty } from '@/domain/types'

export function Ticket({ party }: { party: PublicParty }) {
  const { day, month, weekday } = dateParts(party.date)
  return (
    <div className="ticket">
      <div>
        <div className="ticket-columns">
          <div>
            <p className="muted text-xs">Date</p>
            <p className="display" style={{ fontSize: 21, marginTop: 3 }}>
              {day} {month}
            </p>
            <p className="muted text-sm">{weekday}</p>
          </div>
          <div>
            <p className="muted text-xs">Heure</p>
            <p className="display" style={{ fontSize: 21, marginTop: 3 }}>
              {party.time}
            </p>
          </div>
        </div>
      </div>
      <div style={{ overflowWrap: 'anywhere' }}>
        <p className="muted text-xs">Lieu</p>
        <p style={{ margin: '2px 0 12px' }}>{party.place || 'À préciser'}</p>
        <p className="muted text-xs">Tenue</p>
        <p style={{ marginTop: 2 }}>{party.dressCode || 'Libre'}</p>
      </div>
    </div>
  )
}
