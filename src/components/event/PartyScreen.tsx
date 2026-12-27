'use client'

import { useRouter } from 'next/navigation'
import { formatRelative } from '@/domain/dates'
import { duplicateParty } from '@/domain/party'
import { getTheme, themeImage } from '@/domain/themes'
import type { Party } from '@/domain/types'
import { useDevice } from '../device/DeviceContext'
import { NavBar } from '../device/NavBar'
import { NotFound } from '../NotFound'
import { useParty, useStore } from '../Store'
import { Icon } from '../ui/Icon'
import { Photo } from '../ui/Photo'
import { useActions } from '../useActions'
import { BudgetPanel } from './BudgetPanel'
import { PartyForm } from './forms'
import { GuestsPanel } from './GuestsPanel'
import { IdeasPanel } from './IdeasPanel'
import { OverviewPanel } from './OverviewPanel'
import { PanelTabs } from './PanelTabs'
import { TasksPanel } from './TasksPanel'

function usePartyMenu(party: Party | undefined) {
  const { openSheet, close } = useDevice()
  const { today } = useStore()
  const run = useActions()
  const router = useRouter()
  if (!party) return { openMenu: () => {}, duplicate: () => {} }

  const duplicate = () => {
    const copy = duplicateParty(party, today)
    close()
    run({ type: 'party.create', party: copy }, { message: 'Copie prévue dans 30 jours' })
    router.push(`/soirees/${copy.id}`)
  }
  const remove = () => {
    close()
    router.push('/')
    run(
      { type: 'party.delete', partyId: party.id },
      { message: 'Soirée supprimée', undo: { type: 'party.create', party } },
    )
  }
  const confirmRemoval = () =>
    openSheet(
      'Supprimer cette soirée ?',
      <div style={{ display: 'grid', gap: 10 }}>
        <p className="muted" style={{ margin: '-8px 0 8px' }}>
          Ses invités, ses tâches et ses dépenses seront supprimés.
        </p>
        <button className="button danger" onClick={remove}>
          Supprimer
        </button>
        <button className="button secondary" onClick={close}>
          Annuler
        </button>
      </div>,
    )
  const openMenu = () =>
    openSheet(
      party.title,
      <div style={{ display: 'grid', gap: 10 }}>
        <button
          className="button secondary"
          onClick={() => openSheet('Modifier la soirée', <PartyForm party={party} />)}
        >
          Modifier
        </button>
        <button className="button secondary" onClick={duplicate}>
          Dupliquer
        </button>
        <button className="button danger" onClick={confirmRemoval}>
          Supprimer la soirée
        </button>
        <button className="button secondary" onClick={close}>
          Annuler
        </button>
      </div>,
    )
  return { openMenu, duplicate }
}

export function PartyScreen({ id }: { id: string }) {
  const party = useParty(id)
  const { today } = useStore()
  const { openMenu, duplicate } = usePartyMenu(party)
  if (!party) return <NotFound />

  return (
    <>
      <NavBar
        title={party.title}
        back="/"
        action={
          <button className="icon-button" onClick={openMenu} aria-label="Actions">
            <Icon name="more" />
          </button>
        }
      />
      <div className="hero">
        <Photo src={themeImage(party.themeId)} />
        <div className="pills" style={{ marginBottom: 10 }}>
          <span className="pill">{formatRelative(party.date, today)}</span>
          <span className="pill">{getTheme(party.themeId).name}</span>
        </div>
        <h1 style={{ overflowWrap: 'anywhere' }}>{party.title}</h1>
      </div>
      <div className="gutter">
        <PanelTabs
          render={(tab) => {
            switch (tab) {
              case 'apercu':
                return <OverviewPanel party={party} onDuplicate={duplicate} />
              case 'invites':
                return <GuestsPanel party={party} />
              case 'taches':
                return <TasksPanel party={party} />
              case 'budget':
                return <BudgetPanel party={party} />
              case 'idees':
                return <IdeasPanel party={party} />
            }
          }}
        />
      </div>
    </>
  )
}
