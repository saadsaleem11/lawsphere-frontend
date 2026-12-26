import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Briefcase } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import CaseTracker, { StageBadge } from '../../components/CaseTracker'
import { niceDate, daysUntil } from '../../utils/dates'

const FILTERS = { All: () => true, 'In hearing': (c) => ['Registered', 'Hearing'].includes(c.stage), Decided: (c) => ['Judgment', 'Closed'].includes(c.stage) }

// Cases the court registry has allocated to this judge.
export default function AssignedCases() {
  const cf = useCaseFile()
  const [params] = useSearchParams()
  // A dashboard number can open this list already filtered (?filter=Drafts).
  const [filter, setFilter] = useState(FILTERS[params.get('filter')] ? params.get('filter') : 'All')
  const [q, setQ] = useState('')
  const cases = cf.judgeCases()
  const court = (c) => c.links.filter((l) => l.kind === 'Court').map((l) => l.number).join(', ')
  const shown = cases.filter(FILTERS[filter]).filter((c) => `${c.title} ${court(c)} ${c.id}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (a.nextHearing || '9999').localeCompare(b.nextHearing || '9999'))

  return (
    <div>
      <h1 className="text-2xl font-bold">My Cases</h1>
      <p className="mb-4 mt-1 text-sm text-slate-600">Cases allocated to your court, the next hearing first.</p>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {Object.keys(FILTERS).map((k) => (
          <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)} className={`min-h-[38px] rounded-full border px-4 text-sm ${filter === k ? 'border-[#0E1A2B] bg-[#0E1A2B] font-semibold text-[#E3C98F]' : 'border-slate-300 bg-white text-slate-700'}`}>
            {k} ({cases.filter(FILTERS[k]).length})
          </button>
        ))}
        <div className="relative ms-auto w-full sm:w-64">
          <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Case title or number" aria-label="Filter cases" className="h-10 w-full rounded-lg border border-slate-300 bg-white ps-9 pe-3 text-sm" />
        </div>
      </div>
      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center"><Briefcase size={30} className="mx-auto mb-2 text-slate-400" /><p className="font-semibold">No cases here</p></div>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {shown.map((c) => (
            <li key={c.id}>
              <Link to={`/judge/assigned/${c.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-[#FBF6EA]">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{c.title}</span>
                  <span className="block truncate text-xs text-slate-600">{court(c)} · {c.type} · {c.nextHearing ? (daysUntil(c.nextHearing) < 0 ? `Overdue: hearing of ${niceDate(c.nextHearing)} not recorded` : `Next hearing ${niceDate(c.nextHearing)}`) : 'No hearing fixed'}</span>
                  <CaseTracker c={c} compact />
                </span>
                <StageBadge stage={c.stage} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
