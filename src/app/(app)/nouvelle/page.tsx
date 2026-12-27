import type { Metadata } from 'next'
import { CreateScreen } from '@/components/CreateScreen'
import { todayIn } from '@/domain/dates'
import { findTheme } from '@/domain/themes'

export const metadata: Metadata = { title: 'Nouvelle soirée' }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function Page({ searchParams }: Props) {
  const { theme, date } = await searchParams
  const validDate = typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date) && date >= todayIn()
  return (
    <CreateScreen
      theme={typeof theme === 'string' ? findTheme(theme) : undefined}
      initialDate={validDate ? date : undefined}
    />
  )
}
