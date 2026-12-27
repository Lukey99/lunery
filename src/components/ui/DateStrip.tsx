'use client'

import { useEffect, useRef } from 'react'
import { addDays, dateParts, formatLong } from '@/domain/dates'
import type { IsoDate } from '@/domain/types'

const DAYS_SHOWN = 60

export function DateStrip({
  today,
  selected,
  busy,
  onSelect,
}: {
  today: IsoDate
  selected?: IsoDate
  busy: ReadonlySet<IsoDate>
  onSelect: (date: IsoDate) => void
}) {
  const strip = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = strip.current
    const active = element?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!element || !active) return
    element.scrollTo({
      left: active.offsetLeft - element.offsetLeft - element.clientWidth / 2 + 35,
      behavior: 'smooth',
    })
  }, [selected])

  return (
    <div className="scroller date-strip" ref={strip}>
      {Array.from({ length: DAYS_SHOWN }, (_, index) => {
        const date = addDays(today, index)
        const { day, weekday } = dateParts(date)
        return (
          <button
            key={date}
            type="button"
            className={`date ${busy.has(date) ? 'has-event' : ''}`}
            aria-pressed={date === selected}
            aria-label={`${formatLong(date)}${busy.has(date) ? ', soirée prévue' : ''}`}
            onClick={() => onSelect(date)}
          >
            {day}
            <small>{weekday.slice(0, 3)}</small>
          </button>
        )
      })}
    </div>
  )
}
