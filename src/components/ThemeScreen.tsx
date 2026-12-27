'use client'

import Link from 'next/link'
import { formatMoney } from '@/domain/format'
import { inspirationsFor } from '@/domain/inspirations'
import { themeImage } from '@/domain/themes'
import type { Theme } from '@/domain/types'
import { useDevice } from './device/DeviceContext'
import { NavBar } from './device/NavBar'
import { InspirationViewer } from './InspirationViewer'
import { FavoriteButton } from './ThemeCard'
import { Icon } from './ui/Icon'
import { Photo } from './ui/Photo'

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="section">
      <h2 style={{ marginBottom: 12 }}>{title}</h2>
      <div className="list">
        {items.map((item) => (
          <div key={item} className="row">
            <div>{item}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ThemeScreen({ theme }: { theme: Theme }) {
  const { openOverlay } = useDevice()
  const inspirations = inspirationsFor(theme.id)
  return (
    <>
      <NavBar title={theme.name} back="/themes" action={<FavoriteButton theme={theme} />} />
      <div className="hero">
        <Photo src={themeImage(theme.id)} />
        <h1>{theme.name}</h1>
        <p style={{ marginTop: 6 }}>{theme.tagline}</p>
      </div>
      <div className="gutter">
        <div className="pills">
          <span className="pill">
            <Icon name="user" />
            {theme.minGuests} à {theme.maxGuests}
          </span>
          <span className="pill">{formatMoney(theme.costPerGuest)} par personne</span>
        </div>
        <div className="section">
          <h2 style={{ marginBottom: 12 }}>Inspirations</h2>
          <div className="scroller" style={{ marginInline: -18 }}>
            {inspirations.map((item) => (
              <button
                key={item.id}
                className="photo-card"
                style={{ width: 148, height: 198, padding: 13 }}
                aria-label={`Ouvrir « ${item.title} »`}
                onClick={() =>
                  openOverlay(<InspirationViewer items={inspirations} startId={item.id} />)
                }
              >
                <Photo src={item.image} />
                <span className="text-sm" style={{ fontWeight: 500, lineHeight: 1.25 }}>
                  {item.title}
                </span>
              </button>
            ))}
          </div>
        </div>
        <List title="Déco" items={theme.decor} />
        <List title="À manger et à boire" items={theme.menu} />
        <List title="Activités" items={theme.activities} />
        <List title="Tenue et musique" items={[theme.dressCode, theme.music]} />
        <Link className="button" style={{ marginTop: 26 }} href={`/nouvelle?theme=${theme.id}`}>
          Choisir ce thème
        </Link>
      </div>
    </>
  )
}
