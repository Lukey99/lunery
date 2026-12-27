import Link from 'next/link'
import type { ReactNode } from 'react'
import { Icon } from '../ui/Icon'

export function NavBar({
  title = '',
  back,
  action,
  alwaysVisible = false,
}: {
  title?: string
  back?: string
  action?: ReactNode
  alwaysVisible?: boolean
}) {
  return (
    <div className={`navbar ${alwaysVisible ? 'always-visible' : ''}`}>
      {back && (
        <Link className="icon-button" href={back} aria-label="Retour">
          <Icon name="back" />
        </Link>
      )}
      <b>{title}</b>
      {action ?? (back && <span style={{ width: 46 }} />)}
    </div>
  )
}
