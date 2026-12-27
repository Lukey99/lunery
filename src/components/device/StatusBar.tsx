'use client'

import { useSyncExternalStore } from 'react'

const read = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
const subscribe = (notify: () => void) => {
  const timer = setInterval(notify, 15_000)
  return () => clearInterval(timer)
}

/** Barre d'état décorative, visible seulement quand l'app est montrée dans un téléphone. */
export function StatusBar() {
  const time = useSyncExternalStore(subscribe, read, () => '')
  return (
    <div className="status-bar" aria-hidden="true">
      <span>{time}</span>
      <svg viewBox="0 0 70 14">
        <rect y="8" width="3.4" height="6" rx="1" />
        <rect x="5" y="5.5" width="3.4" height="8.5" rx="1" />
        <rect x="10" y="3" width="3.4" height="11" rx="1" />
        <rect x="15" width="3.4" height="14" rx="1" />
        <rect
          x="44"
          y=".6"
          width="22"
          height="12.8"
          rx="4"
          fill="none"
          stroke="#fff"
          strokeOpacity=".5"
        />
        <rect x="46" y="2.6" width="15" height="8.8" rx="2.4" />
        <rect x="67.5" y="4.8" width="1.6" height="4.4" rx=".8" />
      </svg>
    </div>
  )
}
