import type { Metadata } from 'next'
import { PartyScreen } from '@/components/event/PartyScreen'

export const metadata: Metadata = { title: 'Soirée' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <PartyScreen id={(await params).id} />
}
