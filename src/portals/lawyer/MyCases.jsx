import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Briefcase, Search, FileText } from 'lucide-react'
import { useCaseFile, CASE_TYPES, COURT_FOR_TYPE } from '../../context/CaseFileContext'
import CourtSelect from '../../components/CourtSelect'
import { useLawyerData } from '../../context/LawyerDataContext'
import CaseTracker, { StageBadge } from '../../components/CaseTracker'
import Modal from '../../components/Modal'

const field = 'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm'
const FILTERS = { All: () => true, Active: (c) => !['Judgment', 'Closed'].includes(c.stage), Drafts: (c) => c.stage === 'Draft', Decided: (c) => ['Judgment', 'Closed'].includes(c.stage) }

// All the lawyer's cases. Each one opens its own case file with documents, hearings and history.
export default function MyCases() {
  const cf = useCaseFile()
  const { clients } = useLawyerData()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // A dashboard number can open this list already filtered (?filter=Drafts).
  const [filter, setFilter] = useState(FILTERS[params.get('filter')] ? params.get('filter') : 'All')
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(false)
  const [f, setF] = useState({ title: '', client: '', type: 'Civil', court: COURT_FOR_TYPE.Civil })
  const [type, setType] = useState('')
  const [err, setErr] = useState('')

  const cases = cf.lawyerCases()
  const shown = cases.filter(FILTERS[filter]).filter((c) => !type || c.type === type).filter((c) => `${c.title} ${c.client?.name || ''} ${c.id}`.toLowerCase().includes(q.toLowerCase()))
  const names = [...new Set([...cases.map((c) => c.client?.name).filter(Boolean), ...clients.filter((c) => c.manual).map((c) => c.name)])]

  function save(e) {
    e.preventDefault()
    if (f.title.trim().length < 3) return setErr('Give the case a title, e.g. Ahmed v. Rashid.')
    if (f.client.trim().length < 3) return setErr('Enter the client’s name.')
    if (!f.court) return setErr('Choose the court.')
    const known = clients.find((c) => c.name.toLowerCase() === f.client.trim().toLowerCase())
    const id = cf.openCase({ title: f.title.trim(), type: f.type, court: f.court, client: { name: f.client.trim(), email: known?.email || '' }, from: 'Added by lawyer' })
    setAdding(false)
    navigate(`/lawyer/cases/${id}?tab=documents`)
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My Cases</h1>
          <p className="mt-1 text-sm text-slate-600">Each case keeps its own documents, hearings and history.</p>
        </div>
        <button onClick={() => { setAdding(true); setErr('') }} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"><Plus size={16} />New case</button>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {Object.keys(FILTERS).map((k) => (
          <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)} className={`min-h-[38px] rounded-full border px-4 text-sm ${filter === k ? 'border-[#0E1A2B] bg-[#0E1A2B] font-semibold text-[#E3C98F]' : 'border-slate-300 bg-white text-slate-700'}`}>
            {k} ({cases.filter(FILTERS[k]).length})
          </button>
        ))}
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Case type" className="ms-auto h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm">
          <option value="">All case types</option>
          {[...new Set(cases.map((c) => c.type))].sort().map((t) => <option key={t}>{t}</option>)}
        </select>
        <div className="relative w-full sm:w-64">
          <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by title, client or ID" aria-label="Filter cases" className="h-10 w-full rounded-lg border border-slate-300 bg-white ps-9 pe-3 text-sm" />
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Briefcase size={30} className="mx-auto mb-2 text-slate-400" />
          <p className="font-semibold">No cases here</p>
          <p className="text-sm text-slate-600">Accept a client request or add a new case.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {shown.map((c) => (
            <li key={c.id}>
              <Link to={`/lawyer/cases/${c.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-[#FBF6EA]">
                <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4E9CF] text-[#9C7A33] sm:flex"><Briefcase size={18} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{c.title}</span>
                  <span className="block truncate text-xs text-slate-600">
                    {c.id} · {c.type} · {c.client?.name || 'No client'} · <FileText size={12} className="inline" /> {c.docs.length}
                  </span>
                  <CaseTracker c={c} compact />
                </span>
                <StageBadge stage={c.stage} />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {adding && (
        <Modal title="New case" onClose={() => setAdding(false)}>
          <p className="mb-3 text-sm text-slate-600">For a case you are taking on without an online request.</p>
          <form onSubmit={save} className="space-y-3" noValidate>
            <label className="block text-sm">Case title<input className={`${field} mt-1`} value={f.title} onChange={(e) => { setF({ ...f, title: e.target.value }); setErr('') }} placeholder="e.g. Ahmed v. Rashid" autoFocus /></label>
            <label className="block text-sm">Client
              <input className={`${field} mt-1`} list="client-names" value={f.client} onChange={(e) => { setF({ ...f, client: e.target.value }); setErr('') }} placeholder="Type or pick a client" />
              <datalist id="client-names">{names.map((n) => <option key={n} value={n} />)}</datalist>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">Case type
                <select className={`${field} mt-1`} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value, court: COURT_FOR_TYPE[e.target.value] || f.court })}>
                  {CASE_TYPES.map((x) => <option key={x}>{x}</option>)}
                </select>
              </label>
              <label className="block text-sm">Court<CourtSelect className={`${field} mt-1`} value={f.court} onChange={(v) => { setF({ ...f, court: v }); setErr('') }} /></label>
            </div>
            {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setAdding(false)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Cancel</button>
              <button className="min-h-[44px] rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">Create case</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
