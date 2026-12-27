import type { ReactNode } from 'react'
import { AppShell } from '@/components/device/AppShell'
import { StoreProvider } from '@/components/Store'
import { todayIn } from '@/domain/dates'
import { loadWorkspace } from '@/server/workspace'

export default async function AppLayout({ children }: { children: ReactNode }) {
  const workspace = await loadWorkspace()
  return (
    <StoreProvider initial={workspace} today={todayIn()}>
      <AppShell>{children}</AppShell>
    </StoreProvider>
  )
}
