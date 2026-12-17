import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Briefcase } from 'lucide-react'
import { useJudgeData } from '../../context/JudgeDataContext'
import { niceDate } from '../../utils/dates'

export const statusStyle = {
  Pending: 'bg-slate-100 text-slate-700',
  'Hearing scheduled': 'bg-teal-50 text-teal-800',
  'Reserved for judgment': 'bg-amber-50 text-amber-800',
  Decided: 'bg-emerald-50 text-emerald-800',
}

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'

export default function AssignedCases() {
  const { cases } = useJudgeData()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')

  const text = q.trim().toLowerCase()
  const shown = cases
    .filter((c) => !status || c.status === status)
    .filter((c) => !type || c.type === type)
    .filter((c) => !text || `${c.number} ${c.title}`.toLowerCase().includes(text))
    .sort((a, b) => (a.nextHearing || '9999').localeCompare(b.nextHearing || '9999'))

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Assigned Cases</h1>
      <p className="mb-4 text-sm text-slate-600">Cases assigned to your court, sorted by the next hearing date.</p>

      <div className="mb-4 flex flex-col gap-3">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search cases"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by case number or title"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <select className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {Object.keys(statusStyle).map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className={field} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All types</option>
            <option>Criminal</option>
            <option>Civil</option>
          </select>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Briefcase size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No cases match</p>
          <p className="text-sm text-slate-600">Try different filters.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((c) => (
            <li key={c.id}>
              <Link to={`/judge/assigned/${c.id}`} className="block rounded-xl border border-slate-200 bg-white p-5 hover:border-teal-300">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{c.title}</div>
                    <div className="text-sm text-slate-600">{c.number} · {c.type}</div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[c.status]}`}>{c.status}</span>
                </div>
                <div className="mt-2 text-sm text-slate-700">
                  {c.nextHearing ? `Next hearing: ${niceDate(c.nextHearing)}` : c.status === 'Decided' ? 'Case decided' : 'No hearing fixed'}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}