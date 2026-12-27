import type { CSSProperties } from 'react'

const PATHS = {
  home: 'M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500H15v-6H9v6H5.500A1.500 1.500 0 0 1 4 19z',
  tasks:
    'M10 6h10M10 12h10M10 18h10M4 6l1.200 1.200L7.300 5M4 12l1.200 1.200L7.300 11M4 18l1.200 1.200L7.300 17',
  grid: 'M4 5.500A1.500 1.500 0 0 1 5.500 4H10v6H4zM14 4h4.500A1.500 1.500 0 0 1 20 5.500V10h-6zM4 14h6v6H5.500A1.500 1.500 0 0 1 4 18.500zM14 14h6v4.500a1.500 1.500 0 0 1-1.500 1.500H14z',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  back: 'M15 5l-7 7 7 7',
  more: 'M5.500 12h.01M12 12h.01M18.500 12h.01',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  heart:
    'M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 7.500 2.800C19.500 15.400 12 20 12 20z',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  close: 'M6 6l12 12M18 6L6 18',
  star: 'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z',
  play: 'M7 4.500v15l12.500-7.500z',
  link: 'M10 14a4 4 0 0 0 5.700 0l3.200-3.200a4 4 0 0 0-5.700-5.700L12 6.300M14 10a4 4 0 0 0-5.700 0l-3.200 3.200a4 4 0 0 0 5.700 5.700l1.200-1.200',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20c.8-3.600 3.800-5.500 7.500-5.500s6.700 1.900 7.500 5.500',
} as const

export type IconName = keyof typeof PATHS

export function Icon({
  name,
  className = '',
  style,
}: {
  name: IconName
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg className={`icon ${className}`} style={style} viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
