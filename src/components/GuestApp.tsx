'use client'

import type { CSSProperties } from 'react'
import { themeImage } from '@/domain/themes'
import type { PublicParty } from '@/domain/types'
import { DeviceFrame } from './device/DeviceFrame'
import { Invitation } from './Invitation'

export function GuestApp({ party }: { party: PublicParty }) {
  return (
    <div className="stage">
      <div
        className="backdrop"
        style={{ '--image': `url(${themeImage(party.themeId)})` } as CSSProperties}
      />
      <DeviceFrame>
        <main className="screen">
          <Invitation party={party} />
        </main>
      </DeviceFrame>
    </div>
  )
}
