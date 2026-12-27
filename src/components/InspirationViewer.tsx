'use client'

import { useEffect, useRef } from 'react'
import { CATEGORY_LABELS } from '@/domain/inspirations'
import type { Inspiration } from '@/domain/types'
import { useDevice } from './device/DeviceContext'
import { prefersReducedMotion } from './device/motion'
import { useParty } from './Store'
import { Icon } from './ui/Icon'
import { Photo } from './ui/Photo'
import { useKeepIdea, useAddTask } from './event/hooks'

function PartyActions({ partyId, item }: { partyId: string; item: Inspiration }) {
  const party = useParty(partyId)
  const keep = useKeepIdea()
  const addTask = useAddTask()
  if (!party) return null
  const kept = party.keptIdeas.includes(item.id)
  return (
    <div className="viewer-actions">
      <div style={{ display: 'grid', justifyItems: 'center', gap: 4 }}>
        <button
          className={`icon-button ${kept ? 'is-active' : ''}`}
          aria-pressed={kept}
          aria-label={`Garder « ${item.title} »`}
          onClick={() => keep(party, item.id)}
        >
          <Icon name="heart" />
        </button>
        Garder
      </div>
      <div style={{ display: 'grid', justifyItems: 'center', gap: 4 }}>
        <button
          className="icon-button"
          aria-label={`Ajouter « ${item.title} » aux tâches`}
          onClick={() => addTask(party, item.title)}
        >
          <Icon name="plus" />
        </button>
        Tâche
      </div>
    </div>
  )
}

/** Galerie verticale en plein écran. Seule la vidéo visible est lue. */
export function InspirationViewer({
  items,
  startId,
  partyId,
}: {
  items: Inspiration[]
  startId: string
  partyId?: string
}) {
  const { close } = useDevice()
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = scroller.current
    if (!root) return
    const start = items.findIndex((item) => item.id === startId)
    root.scrollTop = root.clientHeight * Math.max(0, start)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const video = target.querySelector('video')
          if (!video) continue
          if (isIntersecting && !prefersReducedMotion()) video.play().catch(() => {})
          else video.pause()
        }
      },
      { root, threshold: 0.6 },
    )
    for (const child of root.children) observer.observe(child)
    return () => observer.disconnect()
  }, [items, startId])

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label="Inspirations" tabIndex={-1}>
      <button className="icon-button viewer-close" onClick={close} aria-label="Fermer">
        <Icon name="close" />
      </button>
      <div className="viewer-scroll" ref={scroller} tabIndex={0}>
        {items.map((item) => (
          <section key={item.id} className={`viewer-item ${item.video ? '' : 'slow-zoom'}`}>
            {item.video ? (
              <video src={item.video} poster={item.image} muted loop playsInline />
            ) : (
              <Photo src={item.image} />
            )}
            <div className="viewer-text">
              <span className="pill">{CATEGORY_LABELS[item.category]}</span>
              <h2 style={{ margin: '10px 0 4px' }}>{item.title}</h2>
              <p className="text-sm">Sélection Lunery</p>
            </div>
            {partyId && <PartyActions partyId={partyId} item={item} />}
          </section>
        ))}
      </div>
    </div>
  )
}
