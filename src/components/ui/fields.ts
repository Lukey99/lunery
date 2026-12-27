import type { SubmitEvent } from 'react'
import { MAX_COMPANIONS } from '@/domain/party'

/** Lecture typée d'un formulaire, sans état React pour chaque champ. */
export function readForm(event: SubmitEvent<HTMLFormElement>) {
  event.preventDefault()
  const data = new FormData(event.currentTarget)
  const text = (name: string) => String(data.get(name) ?? '').trim()
  return { text, number: (name: string) => Number(text(name)) }
}

export const COMPANION_OPTIONS = Array.from({ length: MAX_COMPANIONS + 1 }, (_, index) => index)
