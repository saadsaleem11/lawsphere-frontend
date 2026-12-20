import { COURTS } from '../context/CaseFileContext'

// One dropdown of courts, grouped by level. Used wherever a court is chosen.
export default function CourtSelect({ value, onChange, className = '', placeholder = 'Choose the court' }) {
  const known = COURTS.some((g) => g.list.includes(value))
  return (
    <select className={className} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {value && !known && <option value={value}>{value}</option>}
      {COURTS.map((g) => (
        <optgroup key={g.group} label={g.group}>
          {g.list.map((c) => <option key={c} value={c}>{c}</option>)}
        </optgroup>
      ))}
    </select>
  )
}
