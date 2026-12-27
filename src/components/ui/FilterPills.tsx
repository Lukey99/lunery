import type { CSSProperties } from 'react'

export function FilterPills<T extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  style?: CSSProperties
}) {
  return (
    <div className="scroller filter-pills" style={style} role="group" aria-label="Filtrer">
      {options.map((option) => (
        <button
          key={option.value}
          className="pill"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
