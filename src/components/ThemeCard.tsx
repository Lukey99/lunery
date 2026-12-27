'use client'

import Link from 'next/link'
import type { CSSProperties } from 'react'
import { formatMoney } from '@/domain/format'
import { themeImage } from '@/domain/themes'
import type { Theme } from '@/domain/types'
import { useStore } from './Store'
import { Icon } from './ui/Icon'
import { Photo } from './ui/Photo'
import { useActions } from './useActions'

export function FavoriteButton({ theme }: { theme: Theme }) {
  const { favorites } = useStore()
  const run = useActions()
  const active = favorites.includes(theme.id)
  return (
    <button
      className={`icon-button ${active ? 'is-active' : ''}`}
      aria-pressed={active}
      aria-label={`Ajouter ${theme.name} aux favoris`}
      onClick={() =>
        run({
          type: 'favorites.set',
          themeIds: active ? favorites.filter((id) => id !== theme.id) : [...favorites, theme.id],
        })
      }
    >
      <Icon name="heart" />
    </button>
  )
}

export function ThemeCard({ theme, style }: { theme: Theme; style: CSSProperties }) {
  return (
    <div className="photo-card" style={style}>
      <Photo src={themeImage(theme.id)} />
      <Link
        href={`/themes/${theme.id}`}
        aria-label={theme.name}
        style={{ position: 'absolute', inset: 0 }}
      />
      <FavoriteButton theme={theme} />
      <div style={{ pointerEvents: 'none' }}>
        <h3>{theme.name}</h3>
        <p className="text-xs" style={{ marginTop: 4 }}>
          {theme.minGuests} à {theme.maxGuests} personnes
        </p>
        <p className="display" style={{ fontSize: 19, marginTop: 8 }}>
          {formatMoney(theme.costPerGuest)}
          <span className="text-xs" style={{ fontWeight: 400 }}>
            {' '}
            / pers.
          </span>
        </p>
      </div>
    </div>
  )
}
