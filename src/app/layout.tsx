import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/inter/index.css'
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Lunery', template: '%s · Lunery' },
  description: 'Organise une soirée à thème, de la date au dernier invité.',
  appleWebApp: { capable: true, title: 'Lunery', statusBarStyle: 'black-translucent' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0a0b0f',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
