'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { formatRelative } from '@/domain/dates'
import { plural } from '@/domain/format'
import { attendance, past, upcoming } from '@/domain/party'
import { getTheme, themeImage } from '@/domain/themes'
import type { Party } from '@/domain/types'
import { resetDemo } from '@/server/actions'
import { useDevice } from './device/DeviceContext'
import { NavBar } from './device/NavBar'
import { useStore } from './Store'
import { ThemeCard } from './ThemeCard'
import { DateStrip } from './ui/DateStrip'
import { Icon } from './ui/Icon'
import { Photo } from './ui/Photo'

const HIGHLIGHTS = ['jardin-tropical', 'casino-maison', 'karaoke', 'brunch-fleuri', 'cine-maison']

function PartyList({ parties }: { parties: Party[] }) {
  const { today } = useStore()
  return (
    <div className="list">
      {parties.map((party) => (
        <Link key={party.id} className="row" href={`/soirees/${party.id}`}>
          <Photo className="avatar" src={themeImage(party.themeId)} />
          <div>
            <b>{party.title}</b>
            <br />
            <span className="muted text-sm">
              {formatRelative(party.date, today)}, {plural(attendance(party), 'invité')}
            </span>
          </div>
          <Icon name="arrow" />
        </Link>
      ))}
    </div>
  )
}

export function HomeScreen({ greeting }: { greeting: string }) {
  const { parties, today } = useStore()
  const { openSheet, close, toast } = useDevice()
  const router = useRouter()
  const next = upcoming(parties, today)
  const done = past(parties, today)

  const openMenu = () =>
    openSheet(
      'Lunery',
      <div style={{ display: 'grid', gap: 10 }}>
        <p className="muted" style={{ margin: '-8px 0 8px' }}>
          Tu utilises un espace d’essai, sans compte. Il est lié à ce navigateur.
        </p>
        <button
          className="button danger"
          onClick={async () => {
            close()
            await resetDemo()
            toast('Démo réinitialisée')
          }}
        >
          Réinitialiser la démo
        </button>
        <button className="button secondary" onClick={close}>
          Annuler
        </button>
      </div>,
    )

  return (
    <>
      <NavBar
        title="Lunery"
        action={
          <button className="icon-button" onClick={openMenu} aria-label="Options">
            <Icon name="more" />
          </button>
        }
      />
      <div className="gutter" style={{ marginTop: -46, paddingRight: 76 }}>
        <p className="muted">{greeting}</p>
        <h1 style={{ marginTop: 4 }}>Quel soir on fait la fête ?</h1>
      </div>
      <div style={{ marginTop: 14 }}>
        <DateStrip
          today={today}
          busy={new Set(parties.map(({ date }) => date))}
          onSelect={(date) => router.push(`/nouvelle?date=${date}`)}
        />
      </div>
      <div className="gutter section" style={{ marginTop: 20 }}>
        <div className="section-head">
          <h2>À venir</h2>
        </div>
        {next.length ? (
          <PartyList parties={next} />
        ) : (
          <div className="card">
            <p className="muted" style={{ marginBottom: 16 }}>
              Rien de prévu. Touche une date pour commencer.
            </p>
            <Link className="button" href="/nouvelle">
              Créer une soirée
            </Link>
          </div>
        )}
      </div>
      <div className="section">
        <div className="section-head gutter">
          <h2>Pour t’inspirer</h2>
          <Link className="accent" href="/themes" style={{ padding: '10px 0' }}>
            Tout voir
          </Link>
        </div>
        <div className="scroller">
          {HIGHLIGHTS.map((id) => (
            <ThemeCard key={id} theme={getTheme(id)} style={{ width: 262, height: 196 }} />
          ))}
        </div>
      </div>
      {done.length > 0 && (
        <div className="gutter section">
          <div className="section-head">
            <h2>Déjà fêtées</h2>
          </div>
          <PartyList parties={done} />
        </div>
      )}
    </>
  )
}
