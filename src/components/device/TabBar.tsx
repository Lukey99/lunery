import Link from 'next/link'
import type { CSSProperties } from 'react'
import { Icon, type IconName } from '../ui/Icon'
import { TABS } from './ScreenTransition'

const ITEMS: { icon: IconName; label: string }[] = [
  { icon: 'home', label: 'Accueil' },
  { icon: 'tasks', label: 'À faire' },
  { icon: 'grid', label: 'Thèmes' },
]

export function TabBar({ active, hidden }: { active: number; hidden: boolean }) {
  return (
    <nav className="tab-bar" aria-label="Navigation principale" inert={hidden}>
      <div style={{ '--n': Math.max(0, active) } as CSSProperties}>
        <i />
        {ITEMS.map(({ icon, label }, index) => (
          <Link
            key={label}
            href={TABS[index]!}
            aria-current={index === active ? 'page' : undefined}
          >
            <Icon name={icon} />
            {label}
          </Link>
        ))}
      </div>
      <Link href="/nouvelle" aria-label="Créer une soirée">
        <Icon name="plus" />
      </Link>
    </nav>
  )
}
