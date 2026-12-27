'use client'

import {
  Component,
  createRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { ghostOf, prefersReducedMotion, slide } from '../device/motion'

const TABS = {
  apercu: 'Aperçu',
  invites: 'Invités',
  taches: 'Tâches',
  budget: 'Budget',
  idees: 'Idées',
} as const
export type PanelTab = keyof typeof TABS
const ORDER = Object.keys(TABS) as PanelTab[]

/** Même principe que ScreenTransition, limité au contenu de l'onglet. */
class SlidingPanel extends Component<{ tab: PanelTab; children: ReactNode }> {
  private readonly panel = createRef<HTMLDivElement>()

  override getSnapshotBeforeUpdate(previous: { tab: PanelTab }): HTMLElement | null {
    const panel = this.panel.current
    if (previous.tab === this.props.tab || !panel || prefersReducedMotion()) return null
    return ghostOf(panel, 'panel-ghost')
  }

  override componentDidUpdate(
    previous: { tab: PanelTab },
    _state: unknown,
    ghost: HTMLElement | null,
  ) {
    const panel = this.panel.current
    const wrap = panel?.parentElement
    if (!ghost || !panel || !wrap) return
    panel.getAnimations().forEach((animation) => animation.cancel())
    wrap.querySelectorAll('.panel-ghost').forEach((element) => element.remove())
    wrap.append(ghost)
    wrap.classList.add('is-sliding')
    const forward = ORDER.indexOf(this.props.tab) > ORDER.indexOf(previous.tab)
    slide(panel, ghost, wrap.clientWidth, forward ? 1 : -1).onfinish = () => {
      ghost.remove()
      wrap.classList.remove('is-sliding')
    }
  }

  override render() {
    return (
      <div className="panel-wrap">
        <div ref={this.panel} role="tabpanel" id="panel" aria-labelledby={`tab-${this.props.tab}`}>
          {this.props.children}
        </div>
      </div>
    )
  }
}

export function PanelTabs({ render }: { render: (tab: PanelTab) => ReactNode }) {
  const [tab, setTab] = useState<PanelTab>('apercu')

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    const next = step && ORDER[ORDER.indexOf(tab) + step]
    if (!next) return
    setTab(next)
    document.getElementById(`tab-${next}`)?.focus()
  }

  return (
    <>
      <div
        className="segmented with-thumb"
        role="tablist"
        aria-label="Sections de la soirée"
        style={{ '--n': ORDER.indexOf(tab) } as CSSProperties}
        onKeyDown={onKeyDown}
      >
        <i role="presentation" />
        {ORDER.map((value) => (
          <button
            key={value}
            role="tab"
            id={`tab-${value}`}
            aria-controls="panel"
            aria-selected={value === tab}
            tabIndex={value === tab ? 0 : -1}
            onClick={() => setTab(value)}
          >
            {TABS[value]}
          </button>
        ))}
      </div>
      <SlidingPanel tab={tab}>{render(tab)}</SlidingPanel>
    </>
  )
}
