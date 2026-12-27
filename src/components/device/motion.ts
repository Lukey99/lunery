export const SLIDE: KeyframeAnimationOptions = {
  duration: 380,
  easing: 'cubic-bezier(.32, .72, 0, 1)',
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Copie inerte d'un élément, pour l'animer en sortie pendant que React affiche le suivant. */
export function ghostOf(element: HTMLElement, className: string): HTMLElement {
  const ghost = element.cloneNode(true) as HTMLElement
  ghost.className = className
  ghost.inert = true
  ghost.setAttribute('aria-hidden', 'true')
  ghost.removeAttribute('role')
  for (const node of [ghost, ...ghost.querySelectorAll('[id]')]) node.removeAttribute('id')
  return ghost
}

/** Fait sortir l'ancien contenu et entrer le nouveau. direction : 1 vers la droite, -1 vers la gauche. */
export function slide(incoming: HTMLElement, ghost: HTMLElement, width: number, direction: 1 | -1) {
  ghost.animate([{ transform: 'none' }, { transform: `translateX(${-direction * width}px)` }], {
    ...SLIDE,
    fill: 'forwards',
  })
  return incoming.animate(
    [{ transform: `translateX(${direction * width}px)` }, { transform: 'none' }],
    SLIDE,
  )
}
