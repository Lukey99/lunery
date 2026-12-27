'use client'

import { useState, type ReactNode } from 'react'
import { parseLink, searchUrl } from '@/domain/embeds'
import { inspirationsFor } from '@/domain/inspirations'
import { getTheme } from '@/domain/themes'
import type { Inspiration, Party, SharedLink } from '@/domain/types'
import { useDevice } from '../device/DeviceContext'
import { InspirationViewer } from '../InspirationViewer'
import { FilterPills } from '../ui/FilterPills'
import { Icon } from '../ui/Icon'
import { Photo } from '../ui/Photo'
import { LinkForm } from './forms'
import { useKeepIdea } from './hooks'
import { LinkSheet } from './LinkSheet'

type Filter = 'all' | 'videos' | 'kept' | 'links'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Tout' },
  { value: 'videos', label: 'Vidéos' },
  { value: 'kept', label: 'Gardées' },
  { value: 'links', label: 'Nos liens' },
]
const EMPTY: Record<Filter, string> = {
  all: 'Pas encore d’inspiration pour ce thème.',
  videos: 'Pas encore de vidéo pour ce thème.',
  kept: 'Touche le cœur d’une image pour la garder ici.',
  links: 'Colle un lien TikTok, Instagram ou Pinterest pour le partager avec les organisateurs.',
}

function ImageTile({
  item,
  kept,
  onOpen,
  onKeep,
}: {
  item: Inspiration
  kept: boolean
  onOpen: () => void
  onKeep: () => void
}) {
  return (
    <div className="tile">
      <button className="tile-open" onClick={onOpen} aria-label={`Ouvrir « ${item.title} »`}>
        {item.video ? (
          <video
            src={item.video}
            poster={item.image}
            width={420}
            height={item.height}
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          <Photo src={item.image} />
        )}
      </button>
      {item.video && (
        <span className="pill tile-badge">
          <Icon name="play" />
          Vidéo
        </span>
      )}
      <span className="tile-caption">{item.title}</span>
      <button
        className={`icon-button ${kept ? 'is-active' : ''}`}
        aria-pressed={kept}
        aria-label={`Garder « ${item.title} »`}
        onClick={onKeep}
      >
        <Icon name="heart" />
      </button>
    </div>
  )
}

function LinkTile({ link, onOpen }: { link: SharedLink; onOpen: () => void }) {
  return (
    <div className="tile link-tile">
      <div>
        <span className="pill">
          <Icon name="link" />
          {parseLink(link.url).source}
        </span>
      </div>
      <button onClick={onOpen}>
        <b>{link.title}</b>
        <br />
        <span className="text-sm">Ajouté par {link.addedBy}</span>
      </button>
    </div>
  )
}

export function IdeasPanel({ party }: { party: Party }) {
  const { openSheet, openOverlay } = useDevice()
  const keep = useKeepIdea()
  const [filter, setFilter] = useState<Filter>('all')
  const theme = getTheme(party.themeId)

  const images = inspirationsFor(theme.id).filter((item) => {
    if (filter === 'links') return false
    if (filter === 'videos') return item.video !== undefined
    return filter === 'all' || party.keptIdeas.includes(item.id)
  })
  const tiles: ReactNode[] = images.map((item) => (
    <ImageTile
      key={item.id}
      item={item}
      kept={party.keptIdeas.includes(item.id)}
      onKeep={() => keep(party, item.id)}
      onOpen={() =>
        openOverlay(<InspirationViewer items={images} startId={item.id} partyId={party.id} />)
      }
    />
  ))
  if (filter === 'all' || filter === 'links') {
    // Les liens sont glissés entre les images plutôt que rejetés à la fin.
    party.links.forEach((link, index) =>
      tiles.splice(
        2 + index * 2,
        0,
        <LinkTile
          key={link.id}
          link={link}
          onOpen={() => openSheet(link.title, <LinkSheet party={party} link={link} />)}
        />,
      ),
    )
  }

  return (
    <>
      <div className="section-head">
        <h2>Inspirations</h2>
        <button onClick={() => openSheet('Ajouter un lien', <LinkForm party={party} />)}>
          Ajouter un lien
        </button>
      </div>
      <FilterPills
        options={FILTERS}
        value={filter}
        onChange={setFilter}
        style={{ margin: '0 -18px 16px' }}
      />
      {tiles.length ? (
        <div className="masonry">{tiles}</div>
      ) : (
        <div className="card muted">{EMPTY[filter]}</div>
      )}
      <p className="muted text-sm" style={{ margin: '12px 0 10px' }}>
        Chercher plus d’idées sur
      </p>
      <div className="pills">
        {(['TikTok', 'Pinterest', 'Instagram'] as const).map((platform) => (
          <a
            key={platform}
            className="pill"
            style={{ minHeight: 44, paddingInline: 16 }}
            href={searchUrl(platform, theme.name)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {platform}
          </a>
        ))}
      </div>
    </>
  )
}
