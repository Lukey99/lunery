import type { CSSProperties } from 'react'
import { formatMoney } from '@/domain/format'
import { attendance, doneCount, spent } from '@/domain/party'
import type { Party } from '@/domain/types'

const ratio = (value: number, total: number) => (total > 0 ? Math.min(1, value / total) : 0)

export function Rings({ party }: { party: Party }) {
  const done = doneCount(party)
  const coming = attendance(party)
  const total = spent(party)
  const rings = [
    {
      label: 'Tâches',
      text: `${done} sur ${party.tasks.length}`,
      value: ratio(done, party.tasks.length),
      radius: 52,
      color: '#9b72ff',
    },
    {
      label: 'Invités',
      text: `${coming} sur ${party.capacity}`,
      value: ratio(coming, party.capacity),
      radius: 38,
      color: '#f2b25c',
    },
    {
      label: 'Budget',
      text: `${formatMoney(total)} sur ${formatMoney(party.budget)}`,
      value: ratio(total, party.budget),
      radius: 24,
      color: '#f7f5f3',
    },
  ]
  return (
    <div className="card rings">
      <svg viewBox="0 0 124 124" aria-hidden="true">
        {rings.map(({ label, radius, color, value }) => {
          const length = 2 * Math.PI * radius
          return (
            <g key={label} stroke={color}>
              <circle cx="62" cy="62" r={radius} strokeOpacity=".17" />
              {value > 0 && (
                <circle
                  className="ring-value"
                  cx="62"
                  cy="62"
                  r={radius}
                  strokeDasharray={length}
                  strokeDashoffset={length * (1 - value)}
                  style={{ '--c': length } as CSSProperties}
                />
              )}
            </g>
          )
        })}
      </svg>
      <div className="text-sm" style={{ display: 'grid', gap: 9 }}>
        {rings.map(({ label, color, text }) => (
          <div key={label}>
            <span className="dot" style={{ background: color }} />
            <span className="muted">{label}</span>
            <br />
            <b style={{ fontWeight: 600, fontSize: 16, marginLeft: 17 }}>{text}</b>
          </div>
        ))}
      </div>
    </div>
  )
}
