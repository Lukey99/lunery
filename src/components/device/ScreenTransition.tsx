'use client'

import { Component, createRef, type ReactNode } from 'react'
import { ghostOf, prefersReducedMotion, slide } from './motion'

export const TABS = ['/', '/a-faire', '/themes'] as const

const tabIndex = (path: string) => (TABS as readonly string[]).indexOf(path)

interface Props {
  path: string
  children: ReactNode
}
interface Snapshot {
  ghost: HTMLElement | null
  scrollTop: number
  scrollers: number[]
}

/**
 * Transitions entre écrans, comme sur iOS : glissement entre onglets,
 * poussée vers un écran de détail, retour en arrière.
 *
 * Une classe, car React n'offre pas d'équivalent en hook à getSnapshotBeforeUpdate :
 * c'est le seul moment où l'ancien écran est encore dans la page.
 */
export class ScreenTransition extends Component<Props> {
  private readonly main = createRef<HTMLElement>()
  private readonly scrollPositions = new Map<string, number>()

  override getSnapshotBeforeUpdate(previous: Props): Snapshot | null {
    const main = this.main.current
    if (previous.path === this.props.path || !main) return null
    const betweenTabs = tabIndex(previous.path) >= 0 && tabIndex(this.props.path) >= 0
    const scrolled = main.classList.contains('is-scrolled') ? ' is-scrolled' : ''
    return {
      scrollTop: main.scrollTop,
      scrollers: [...main.querySelectorAll('.scroller')].map((element) => element.scrollLeft),
      ghost:
        betweenTabs && !prefersReducedMotion()
          ? ghostOf(main, `screen screen-ghost is-sliding${scrolled}`)
          : null,
    }
  }

  override componentDidUpdate(previous: Props, _state: unknown, snapshot: Snapshot | null) {
    const main = this.main.current
    if (!snapshot || !main) return
    const from = tabIndex(previous.path)
    const to = tabIndex(this.props.path)
    const goingBack = to >= 0 && from < 0

    main.getAnimations().forEach((animation) => animation.cancel())
    main.parentElement?.querySelectorAll('.screen-ghost').forEach((ghost) => ghost.remove())
    main.classList.remove('push', 'pop', 'entered', 'is-sliding')
    void main.offsetWidth // relance les animations CSS

    this.scrollPositions.set(previous.path, snapshot.scrollTop)
    main.scrollTop = goingBack ? (this.scrollPositions.get(this.props.path) ?? 0) : 0
    main.classList.add('entered')

    if (snapshot.ghost) {
      const { ghost, scrollers } = snapshot
      main.before(ghost)
      ghost.scrollTop = snapshot.scrollTop
      ghost.querySelectorAll('.scroller').forEach((element, index) => {
        element.scrollLeft = scrollers[index] ?? 0
      })
      main.classList.add('is-sliding')
      const animation = slide(main, ghost, main.clientWidth, to > from ? 1 : -1)
      animation.onfinish = () => {
        ghost.remove()
        main.classList.remove('is-sliding')
      }
    } else {
      main.classList.add(goingBack ? 'pop' : 'push')
    }
    main.focus({ preventScroll: true })
  }

  private readonly onScroll = () => {
    const main = this.main.current
    if (!main) return
    main.classList.toggle('is-scrolled', main.scrollTop > (main.querySelector('.hero') ? 210 : 46))
  }

  override render() {
    return (
      <main ref={this.main} className="screen" tabIndex={-1} onScroll={this.onScroll}>
        {this.props.children}
      </main>
    )
  }
}
