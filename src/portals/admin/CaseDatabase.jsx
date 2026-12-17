import { useState } from 'react'
import { Library, Plus, Search, X } from 'lucide-react'
import { useAdminData } from '../../context/AdminDataContext'
import { cases as library } from '../../data/cases'
import { todayStr } from '../../utils/dates'

const COURTS = ['Supreme Court of Pakistan', 'Lahore High Court', 'Islamabad High Court', 'Sindh High Court', 'Peshawar High Court', 'Balochistan High Court']
const STATUSES = ['Indexed', 'Processing', 'Queued', 'Failed']
const statusStyle = {
  Indexed: 'bg-emerald-50 text-emerald-800',
  Processing: 'bg-amber-50 text-amber-800',
  Queued: 'bg-slate-100 text-slate-700',
  Failed: 'bg-red-50 text-red-800',
}

const field = 'h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm'
const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'
const blank = { title: '', court: COURTS[0], citation: '', year: String(new Date().getFullYear()), language: 'EN' }

export default function CaseDatabase() {
  const { dataset, add, remove } = useAdminData()
  const [q, setQ] = useState('')
  const [court, setCourt] = useState('')
  const [status, setStatus] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(blank)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  // Built-in records come from the demo library; added ones are managed here.
  const rows = [
    ...dataset.map((d) => ({ ...d, builtIn: false })),
    ...library.map((c) => ({ id: `lib-${c.id}`, title: c.title, court: c.court, citation: c.citation, year: c.year, language: c.language, status: 'Indexed', builtIn: true })),
  ]

  const text = q.trim().toLowerCase()
  const shown = rows
    .filter((r) => !court || r.court === court)
    .filter((r) => !status || r.status === status)
    .filter((r) => !text || `${r.title} ${r.citation}`.toLowerCase().includes(text))

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  function submit(e) {
    e.preventDefault()
    setMsg('')
    const year = Number(form.year)
    if (form.title.trim().length < 5) return setErr('Enter the case title.')
    if (form.citation.trim().length < 5) return setErr('Enter the citation, for example 2021 SCMR 145.')
    if (!year || year < 1947 || year > new Date().getFullYear()) return setErr(`Enter a year between 1947 and ${new Date().getFullYear()}.`)
    if (rows.some((r) => r.citation.toLowerCase() === form.citation.trim().toLowerCase())) return setErr('A record with this citation already exists.')
    setErr('')
    add('dataset', { title: form.title.trim(), court: form.court, citation: form.citation.trim(), year, language: form.language, added: todayStr(), status: 'Queued' }, 'Added case-law record', form.citation.trim())
    setForm(blank)
    setShowForm(false)
    setMsg(`${form.citation.trim()} added and queued for processing. Run indexing in AI & Dataset Management.`)
  }

  function del(r) {
    if (!window.confirm(`Remove ${r.citation} from the case database?`)) return
    remove('dataset', r.id, 'Removed case-law record', r.citation)
    setMsg(`${r.citation} removed.`)
  }

  return (
    <div className="max-w-5xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Case Database</h1>
          <p className="text-sm text-slate-600">The case-law records available to lawyers, judges and the AI research tool.</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setMsg(''); setErr('') }} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
            <Plus size={18} /> Add record
          </button>
        )}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {showForm && (
        <form onSubmit={submit} noValidate className="mb-5 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Add a case-law record</h2>
            <button type="button" aria-label="Close" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={18} /></button>
          </div>
          <label className={label}>Title
            <input className={input} value={form.title} onChange={set('title')} placeholder="e.g. State v. Example Party" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Court
              <select className={input} value={form.court} onChange={set('court')}>
                {COURTS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className={label}>Citation
              <input className={input} value={form.citation} onChange={set('citation')} placeholder="e.g. 2021 SCMR 145" dir="ltr" />
            </label>
            <label className={label}>Year
              <input className={input} value={form.year} onChange={set('year')} inputMode="numeric" dir="ltr" />
            </label>
            <label className={label}>Language
              <select className={input} value={form.language} onChange={set('language')}>
                <option value="EN">English</option>
                <option value="UR">Urdu</option>
              </select>
            </label>
          </div>
          {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
          <button className="min-h-[44px] rounded-lg bg-[#0B2239] px-6 text-sm font-semibold text-white">Add record</button>
        </form>
      )}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search records"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by title or citation"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select aria-label="Court" className={field} value={court} onChange={(e) => setCourt(e.target.value)}>
          <option value="">All courts</option>
          {COURTS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Status" className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Library size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No records match</p>
          <p className="text-sm text-slate-600">Try different filters, or add a record.</p>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-600">{shown.length} of {rows.length} records</p>
          <ul className="space-y-2">
            {shown.map((r) => (
              <li key={r.id} className="flex flex-wrap items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="min-w-0 flex-1">
                  <div className={`font-semibold ${r.language === 'UR' ? 'urdu' : ''}`}>{r.title}</div>
                  <div className="text-sm text-slate-600"><span dir="ltr">{r.citation}</span> · {r.court} · {r.year} · {r.language}</div>
                  {r.error && <div className="mt-1 text-sm text-red-700">{r.error}</div>}
                  {r.builtIn && <div className="text-xs text-slate-500">Built-in demo record</div>}
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[r.status]}`}>{r.status}</span>
                {!r.builtIn && (
                  <button onClick={() => del(r)} className="min-h-[36px] rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50">Remove</button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-4 text-xs text-slate-600">Sample records are placeholders, not real judgments. A verified dataset will be connected by the backend team.</p>
    </div>
  )
}