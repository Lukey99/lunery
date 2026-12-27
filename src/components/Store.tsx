'use client'

import { useRouter } from 'next/navigation'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Mutation } from '@/domain/mutations'
import { reduce, type Workspace } from '@/domain/reducer'
import type { Guest, IsoDate, Party } from '@/domain/types'
import { mutate } from '@/server/actions'

interface Store extends Workspace {
  today: IsoDate
  /** Applique tout de suite à l'écran, puis enregistre. Renvoie un message en cas d'échec. */
  dispatch: (mutation: Mutation) => Promise<string | null>
  /** Ajoute une réponse que le serveur a déjà enregistrée. */
  receiveGuest: (partyId: string, guest: Guest) => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({
  initial,
  today,
  children,
}: {
  initial: Workspace
  today: IsoDate
  children: ReactNode
}) {
  const router = useRouter()
  const [state, setState] = useState(initial)
  const pending = useRef(0)

  // Données fraîches du serveur (nouvelle réponse d'un invité, par exemple).
  // Ignorées tant qu'un enregistrement est en cours, pour ne pas revenir en arrière.
  useEffect(() => {
    if (pending.current === 0) setState(initial)
  }, [initial])

  const dispatch = useCallback(
    async (mutation: Mutation) => {
      setState((current) => reduce(current, mutation))
      pending.current += 1
      let error: string | null = null
      try {
        const result = await mutate(mutation)
        if (!result.ok) error = result.error
      } catch {
        error = 'Connexion perdue. La modification n’est pas enregistrée.'
      } finally {
        pending.current -= 1
      }
      if (error) router.refresh()
      return error
    },
    [router],
  )

  const receiveGuest = useCallback((partyId: string, item: Guest) => {
    setState((current) => reduce(current, { type: 'guest.save', partyId, item }))
  }, [])

  const value = useMemo(
    () => ({ ...state, today, dispatch, receiveGuest }),
    [state, today, dispatch, receiveGuest],
  )
  return <StoreContext value={value}>{children}</StoreContext>
}

export function useStore(): Store {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore doit être utilisé dans StoreProvider')
  return store
}

export const useParty = (id: string): Party | undefined =>
  useStore().parties.find((party) => party.id === id)
