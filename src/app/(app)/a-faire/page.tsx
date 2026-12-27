import type { Metadata } from 'next'
import { TodoScreen } from '@/components/TodoScreen'

export const metadata: Metadata = { title: 'À faire' }

export default function Page() {
  return <TodoScreen />
}
