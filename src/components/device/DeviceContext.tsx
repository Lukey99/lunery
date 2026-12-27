'use client'

import { createContext, useContext, type ReactNode } from 'react'

export interface Device {
  /** Ouvre un panneau qui monte du bas. */
  openSheet: (title: string, content: ReactNode) => void
  /** Ouvre un contenu en plein écran, comme la galerie. */
  openOverlay: (content: ReactNode) => void
  close: () => void
  toast: (message: string, undo?: () => void) => void
}

export const DeviceContext = createContext<Device | null>(null)

export function useDevice(): Device {
  const device = useContext(DeviceContext)
  if (!device) throw new Error('useDevice doit être utilisé dans un DeviceFrame')
  return device
}
