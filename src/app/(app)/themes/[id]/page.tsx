import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ThemeScreen } from '@/components/ThemeScreen'
import { findTheme } from '@/domain/themes'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findTheme((await params).id)?.name }
}

export default async function Page({ params }: Props) {
  const theme = findTheme((await params).id)
  if (!theme) notFound()
  return <ThemeScreen theme={theme} />
}
