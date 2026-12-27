'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { DeviceContext, type Device } from './DeviceContext'
import { StatusBar } from './StatusBar'

const FOCUSABLE = 'button, a[href], input, select, textarea, [tabindex="0"]'
const TOAST_MS = 5000

type Layer =
  { kind: 'sheet'; title: string; content: ReactNode } | { kind: 'overlay'; content: ReactNode }

function Sheet({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)
  const start = useRef<number | null>(null)

  const move = (event: PointerEvent) => {
    if (start.current === null || !panel.current) return
    panel.current.style.transform = `translateY(${Math.max(0, event.clientY - start.current)}px)`
  }
  const end = (event: PointerEvent) => {
    if (start.current === null) return
    const distance = event.clientY - start.current
    start.current = null
    if (distance > 90) onClose()
    else if (panel.current) panel.current.style.transform = ''
  }

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div
        ref={panel}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <div
          className="grabber"
          onPointerDown={(event) => {
            start.current = event.clientY
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        />
        <h2 style={{ overflowWrap: 'anywhere' }}>{title}</h2>
        {children}
      </div>
    </>
  )
}

/** Un téléphone : cadre, barre d'état, panneaux et messages. Plein écran sur un vrai mobile. */
export function DeviceFrame({
  className = '',
  label,
  children,
}: {
  className?: string
  label?: string
  children: ReactNode
}) {
  const [layer, setLayer] = useState<Layer | null>(null)
  const [message, setMessage] = useState<{ text: string; undo?: () => void } | null>(null)
  const layerRoot = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const open = useCallback((next: Layer) => {
    if (!layerRoot.current?.contains(document.activeElement))
      opener.current = document.activeElement
    setLayer(next)
  }, [])
  const close = useCallback(() => setLayer(null), [])
  const toast = useCallback((text: string, undo?: () => void) => {
    clearTimeout(timer.current)
    setMessage({ text, undo })
    timer.current = setTimeout(() => setMessage(null), TOAST_MS)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (layer)
      layerRoot.current
        ?.querySelector<HTMLElement>('[role="dialog"]')
        ?.focus({ preventScroll: true })
    else if (opener.current instanceof HTMLElement) {
      opener.current.focus({ preventScroll: true })
      opener.current = null
    }
  }, [layer])

  const device = useMemo<Device>(
    () => ({
      openSheet: (title, content) => open({ kind: 'sheet', title, content }),
      openOverlay: (content) => open({ kind: 'overlay', content }),
      close,
      toast,
    }),
    [open, close, toast],
  )

  const trapFocus = (event: KeyboardEvent) => {
    if (event.key === 'Escape') return close()
    if (event.key !== 'Tab' || !layerRoot.current) return
    const items = [...layerRoot.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
    const first = items[0]
    const last = items.at(-1)
    const active = document.activeElement
    if (
      event.shiftKey ? active === first || !items.includes(active as HTMLElement) : active === last
    ) {
      event.preventDefault()
      ;(event.shiftKey ? last : first)?.focus()
    }
  }

  return (
    <DeviceContext value={device}>
      <div className={`device ${className}`} role={label ? 'region' : undefined} aria-label={label}>
        <StatusBar />
        <div inert={layer !== null} style={{ height: '100%' }}>
          {children}
        </div>
        <div ref={layerRoot} onKeyDown={trapFocus}>
          {layer?.kind === 'sheet' && (
            <Sheet title={layer.title} onClose={close}>
              {layer.content}
            </Sheet>
          )}
          {layer?.kind === 'overlay' && layer.content}
        </div>
        <div role="status">
          {message && (
            <div className="toast">
              <span>{message.text}</span>
              {message.undo && (
                <button
                  onClick={() => {
                    message.undo?.()
                    setMessage(null)
                  }}
                >
                  Annuler
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </DeviceContext>
  )
}
