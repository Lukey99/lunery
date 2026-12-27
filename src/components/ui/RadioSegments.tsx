export function RadioSegments<T extends string>({
  name,
  label,
  options,
  defaultValue,
}: {
  name: string
  label: string
  options: Record<T, string>
  defaultValue: NoInfer<T>
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {(Object.entries(options) as [T, string][]).map(([value, text]) => (
        <label key={value}>
          <input type="radio" name={name} value={value} defaultChecked={value === defaultValue} />
          <span>{text}</span>
        </label>
      ))}
    </div>
  )
}
