'use client'

import { useState } from 'react'
import { keysOf, MOODS } from '@/domain/labels'
import { THEMES } from '@/domain/themes'
import type { Mood } from '@/domain/types'
import { NavBar } from './device/NavBar'
import { useStore } from './Store'
import { ThemeCard } from './ThemeCard'
import { FilterPills } from './ui/FilterPills'

type Filter = 'all' | 'favorites' | Mood
const FILTERS: Record<Filter, string> = { all: 'Tous', favorites: 'Favoris', ...MOODS }

export function ThemesScreen() {
  const { favorites } = useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const themes = THEMES.filter((theme) => {
    if (filter === 'all') return true
    return filter === 'favorites' ? favorites.includes(theme.id) : theme.moods.includes(filter)
  })
  return (
    <>
      <NavBar title="Thèmes" />
      <div className="gutter" style={{ marginTop: -46 }}>
        <h1>Thèmes</h1>
      </div>
      <FilterPills
        options={keysOf(FILTERS).map((value) => ({ value, label: FILTERS[value] }))}
        value={filter}
        onChange={setFilter}
        style={{ margin: '14px 0 18px' }}
      />
      <div className="gutter" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {themes.map((theme) => (
          <ThemeCard key={theme.id} theme={theme} style={{ height: 212, padding: 14 }} />
        ))}
      </div>
      {themes.length === 0 && (
        <p className="gutter muted">Touche le cœur d’un thème pour le garder ici.</p>
      )}
    </>
  )
}
