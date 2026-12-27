'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, type CSSProperties, type ReactNode } from 'react'
import { upcoming } from '@/domain/party'
import { themeImage } from '@/domain/themes'
import { Invitation } from '../Invitation'
import { useStore } from '../Store'
import { DeviceFrame } from './DeviceFrame'
import { ScreenTransition, TABS } from './ScreenTransition'
import { TabBar } from './TabBar'

const REFRESH_MS = 8000

/** Sur une soirée ouverte, récupère régulièrement les nouvelles réponses. */
function useLiveReplies(active: boolean) {
  const router = useRouter()
  useEffect(() => {
    if (!active) return
    const refresh = () => {
      if (document.visibilityState === 'visible') router.refresh()
    }
    const timer = setInterval(refresh, REFRESH_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [active, router])
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname()
  const { parties, today, receiveGuest } = useStore()
  const activeTab = (TABS as readonly string[]).indexOf(path)
  const openId = path.match(/^\/soirees\/([^/]+)/)?.[1]
  const themeId = path.match(/^\/themes\/([^/]+)/)?.[1]
  const party = parties.find(({ id }) => id === openId) ?? upcoming(parties, today)[0]
  const backdrop = themeImage(themeId ?? party?.themeId ?? '')
  useLiveReplies(openId !== undefined)

  return (
    <div className="stage">
      <div className="backdrop" style={{ '--image': `url(${backdrop})` } as CSSProperties} />
      <section className="intro">
        <h1>Lunery</h1>
        <p>Organise une soirée à thème, de la date au dernier invité.</p>
        <p>
          À gauche, ton téléphone. À droite, celui d’un invité : réponds à l’invitation et regarde
          sa place se remplir.
        </p>
        <p className="text-xs">Démo : les premières soirées et leurs invités sont fictifs.</p>
      </section>
      <DeviceFrame className={activeTab < 0 ? 'no-tabs' : ''}>
        <ScreenTransition path={path}>{children}</ScreenTransition>
        <TabBar active={activeTab} hidden={activeTab < 0} />
      </DeviceFrame>
      <DeviceFrame className="guest-device" label="Téléphone d’un invité">
        <div className="screen">
          {party ? (
            <Invitation
              key={party.inviteToken}
              party={party}
              onReply={(guest) => receiveGuest(party.id, guest)}
            />
          ) : (
            <p className="gutter muted" style={{ paddingTop: 90 }}>
              Crée une soirée pour voir son invitation.
            </p>
          )}
        </div>
      </DeviceFrame>
    </div>
  )
}
