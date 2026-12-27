import type { Metadata } from 'next'
import { ThemesScreen } from '@/components/ThemesScreen'

export const metadata: Metadata = { title: 'Thèmes' }

export default function Page() {
  return <ThemesScreen />
}
