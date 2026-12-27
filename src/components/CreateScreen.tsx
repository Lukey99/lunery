'use client'

import { useRouter } from 'next/navigation'
import { useState, type CSSProperties } from 'react'
import { addDays, dateParts, formatLong } from '@/domain/dates'
import { formatMoney } from '@/domain/format'
import { keysOf, MOODS, OCCASIONS } from '@/domain/labels'
import { createParty, type PartyDraft } from '@/domain/party'
import { recommendThemes } from '@/domain/recommend'
import { themeImage } from '@/domain/themes'
import type { IsoDate, Mood, Theme } from '@/domain/types'
import { useDevice } from './device/DeviceContext'
import { useStore } from './Store'
import { DateStrip } from './ui/DateStrip'
import { Icon } from './ui/Icon'
import { Photo } from './ui/Photo'
import { useActions } from './useActions'

type Step = 'occasion' | 'date' | 'size' | 'mood' | 'theme'

const MOOD_IMAGES: Record<Mood, string> = {
  festive: 'karaoke',
  relaxed: 'soiree-pyjama',
  elegant: 'defile-maison',
  playful: 'soiree-jeux',
}
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function CreateScreen({ theme, initialDate }: { theme?: Theme; initialDate?: IsoDate }) {
  const { parties, today } = useStore()
  const { toast } = useDevice()
  const run = useActions()
  const router = useRouter()
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState<'push' | 'pop'>('push')
  const [draft, setDraft] = useState<PartyDraft>({
    title: '',
    occasion: 'birthday',
    mood: 'festive',
    date: initialDate ?? addDays(today, 21),
    time: '19:30',
    place: '',
    capacity: 12,
    budget: 15_000,
  })
  const update = (patch: Partial<PartyDraft>) => setDraft((current) => ({ ...current, ...patch }))

  // Un thème choisi d'avance rend inutiles l'ambiance et les propositions.
  const steps: Step[] = theme
    ? ['occasion', 'date', 'size']
    : ['occasion', 'date', 'size', 'mood', 'theme']
  const step = steps[index]!

  const create = (chosen: Theme) => {
    const party = createParty(
      {
        ...draft,
        title: draft.title.trim() || OCCASIONS[draft.occasion],
        place: draft.place.trim(),
      },
      chosen,
      today,
    )
    run({ type: 'party.create', party }, { message: 'Soirée créée, tâches préremplies' })
    router.replace(`/soirees/${party.id}`)
  }
  const goBack = () => {
    if (index === 0) return router.back()
    setDirection('pop')
    setIndex(index - 1)
  }
  const goNext = () => {
    if (step === 'date' && (!draft.date || draft.date < today))
      return toast('Choisis une date à venir')
    if (theme && index === steps.length - 1) return create(theme)
    setDirection('push')
    setIndex(index + 1)
  }

  return (
    <>
      <div className="navbar">
        <button className="icon-button" onClick={goBack} aria-label={index ? 'Retour' : 'Fermer'}>
          <Icon name={index ? 'back' : 'close'} />
        </button>
        <div
          className="progress"
          role="progressbar"
          aria-label="Avancement"
          aria-valuenow={index + 1}
          aria-valuemin={1}
          aria-valuemax={steps.length}
        >
          <i style={{ width: `${((index + 1) / steps.length) * 100}%` }} />
        </div>
        <span className="muted text-sm">
          {index + 1}/{steps.length}
        </span>
      </div>
      <div key={step} className={index || direction === 'pop' ? direction : ''}>
        <form
          className="gutter"
          style={{ display: 'block', paddingTop: 14 }}
          onSubmit={(event) => {
            event.preventDefault()
            goNext()
          }}
        >
          {step === 'occasion' && (
            <>
              <h1>Qu’est-ce qu’on fête ?</h1>
              <div className="list" style={{ margin: '22px 0' }}>
                {keysOf(OCCASIONS).map((value) => (
                  <label key={value} className="choice">
                    <input
                      type="radio"
                      name="occasion"
                      checked={draft.occasion === value}
                      onChange={() => update({ occasion: value })}
                    />
                    <span className="row">
                      <span style={{ flex: 1 }}>{OCCASIONS[value]}</span>
                      <Icon name="check" />
                    </span>
                  </label>
                ))}
              </div>
              <label className="field">
                Nom de la soirée
                <input
                  className="input"
                  maxLength={60}
                  placeholder="Les 30 ans de Nora"
                  value={draft.title}
                  onChange={(event) => update({ title: event.target.value })}
                />
              </label>
            </>
          )}
          {step === 'date' && (
            <>
              <h1>Quand et où ?</h1>
              <p className="muted" style={{ margin: '8px 0 14px' }}>
                {draft.date
                  ? `${formatLong(draft.date)} ${dateParts(draft.date).year}`
                  : 'Choisis une date'}
              </p>
              <div style={{ marginInline: -18 }}>
                <DateStrip
                  today={today}
                  selected={draft.date}
                  busy={new Set(parties.map(({ date }) => date))}
                  onSelect={(date) => update({ date })}
                />
              </div>
              <div className="grid-2" style={{ margin: '22px 0 16px' }}>
                <label className="field">
                  Autre date
                  <input
                    className="input"
                    type="date"
                    required
                    min={today}
                    value={draft.date}
                    onChange={(event) => update({ date: event.target.value })}
                  />
                </label>
                <label className="field">
                  Heure
                  <input
                    className="input"
                    type="time"
                    required
                    value={draft.time}
                    onChange={(event) => update({ time: event.target.value })}
                  />
                </label>
              </div>
              <label className="field">
                Lieu
                <input
                  className="input"
                  maxLength={80}
                  placeholder="Chez moi"
                  value={draft.place}
                  onChange={(event) => update({ place: event.target.value })}
                />
              </label>
            </>
          )}
          {step === 'size' && (
            <>
              <h1>Combien de monde ?</h1>
              <div className="card stepper" style={{ margin: '22px 0 14px' }}>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Une personne de moins"
                  onClick={() => update({ capacity: clamp(draft.capacity - 1, 2, 100) })}
                >
                  <Icon name="minus" />
                </button>
                <div style={{ textAlign: 'center' }}>
                  <p className="display" aria-live="polite">
                    {draft.capacity}
                  </p>
                  <p className="muted text-sm">personnes</p>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Une personne de plus"
                  onClick={() => update({ capacity: clamp(draft.capacity + 1, 2, 100) })}
                >
                  <Icon name="plus" />
                </button>
              </div>
              <div className="card">
                <div className="section-head" style={{ marginBottom: 0 }}>
                  <span>Budget total</span>
                  <span className="display" style={{ fontSize: 28 }}>
                    {formatMoney(draft.budget)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1000}
                  step={10}
                  aria-label="Budget total en euros"
                  value={draft.budget / 100}
                  onChange={(event) => update({ budget: Number(event.target.value) * 100 })}
                  style={{ '--p': `${draft.budget / 1000}%` } as CSSProperties}
                />
                <p className="muted text-sm">
                  {formatMoney(Math.round(draft.budget / draft.capacity / 100) * 100)} par personne
                </p>
              </div>
            </>
          )}
          {step === 'mood' && (
            <>
              <h1>Quelle ambiance ?</h1>
              <div className="grid-2" style={{ marginTop: 22 }}>
                {keysOf(MOODS).map((value) => (
                  <label key={value} className="choice">
                    <input
                      type="radio"
                      name="mood"
                      checked={draft.mood === value}
                      onChange={() => update({ mood: value })}
                    />
                    <span className="photo-card">
                      <Photo src={themeImage(MOOD_IMAGES[value])} />
                      <h3>{MOODS[value]}</h3>
                    </span>
                  </label>
                ))}
              </div>
            </>
          )}
          {step === 'theme' && (
            <>
              <h1>Trois thèmes pour toi</h1>
              <p className="muted" style={{ margin: '8px 0 18px' }}>
                Balaye pour comparer.
              </p>
              <div className="scroller" style={{ marginInline: -18 }}>
                {recommendThemes(draft).map(({ theme: option, reasons }) => (
                  <div
                    key={option.id}
                    className="photo-card tall"
                    style={{ width: 292, height: 430 }}
                  >
                    <Photo src={themeImage(option.id)} />
                    <h2>{option.name}</h2>
                    <p className="text-sm" style={{ margin: '6px 0 12px' }}>
                      {option.tagline}
                    </p>
                    <div className="pills" style={{ marginBottom: 14 }}>
                      {reasons.map((reason) => (
                        <span key={reason} className="pill text-xs">
                          {reason}
                        </span>
                      ))}
                    </div>
                    <button type="button" className="button" onClick={() => create(option)}>
                      Choisir, {formatMoney(option.costPerGuest * draft.capacity)}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          {step !== 'theme' && (
            <button className="button" style={{ marginTop: 24 }}>
              {theme && index === steps.length - 1 ? 'Créer la soirée' : 'Continuer'}
            </button>
          )}
        </form>
      </div>
    </>
  )
}
