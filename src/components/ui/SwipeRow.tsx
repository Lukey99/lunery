import type { ReactNode } from 'react'

/** Ligne à balayer vers la gauche. L'action existe aussi dans le panneau ouvert au toucher. */
export function SwipeRow({
  action,
  label,
  onAction,
  children,
}: {
  action: string
  label: string
  onAction: () => void
  children: ReactNode
}) {
  return (
    <div className="swipe">
      {children}
      <button className="swipe-action" tabIndex={-1} aria-label={label} onClick={onAction}>
        {action}
      </button>
    </div>
  )
}
