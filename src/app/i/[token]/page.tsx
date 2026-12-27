import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GuestApp } from '@/components/GuestApp'
import { findInvitation } from '@/server/invitations'

type Props = { params: Promise<{ token: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const party = await findInvitation((await params).token)
  // Une invitation est privée : jamais dans les moteurs de recherche.
  return {
    title: party ? `Invitation : ${party.title}` : 'Invitation',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
  }
}

export default async function Page({ params }: Props) {
  const party = await findInvitation((await params).token)
  if (!party) notFound()
  return <GuestApp party={party} />
}
