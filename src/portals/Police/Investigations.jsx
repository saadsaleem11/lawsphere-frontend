import { useState } from 'react'
import { Briefcase, Plus, Search, X } from 'lucide-react'
import { usePoliceData } from '../../context/PoliceDataContext'
import { addDays, daysUntil, todayStr } from '../../utils/dates'

const STATUSES = ['Open', 'Active', 'Completed']
const PRIORITIES = ['Normal', 'High', 'Urgent']
const OFFICERS = ['Insp. Bilal', 'SI Ahmed', 'ASI Kamran', 'SI Ayesha']

const statusStyle = {
  Open: 'bg-slate-100 text-slate-700',
  Active: 'bg-teal-50 text-teal-800',
  Completed: 'bg-emerald-50 text-emerald-800',
}
const priorityStyle = {
  Normal: 'text-slate-600',
  High: 'text-amber-700',
  Urgent: 'text-red-700',
}

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'
const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

function dueText(i) {
  if (i.status === 'Completed') return { text: 'Completed', cls: 'text-emerald-700' }
  const d = daysUntil(i.deadline)
  if (d < 0) return { text: `${-d} day${d === -1 ? '' : 's'} overdue`, cls: 'text-red-700' }
  if (d === 0) return { text: 'Due today', cls: 'text-red-700' }
  return { text: `Due in ${d} day${d === 1 ? '' : 's'}`, cls: d <= 3 ? 'text-amber-700' : 'text-slate-600' }
}

export default function Investigations() {
  const { investigations, firs, add, update, log, firOf } = usePoliceData()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [officer, setOfficer] = useState('')
  const [editId, setEditId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({})
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const text = q.trim().toLowerCase()
  const shown = [...investigations]
    .sort((a, b) => (a.status === 'Completed') - (b.status === 'Completed') || a.deadline.localeCompare(b.deadline))
    .filter((i) => !status || i.status === status)
    .filter((i) => !officer || i.officer === officer)
    .filter((i) => !text || `${i.title} ${firOf(i.firId)?.number || ''} ${i.officer}`.toLowerCase().includes(text))

  function openForm() {
    setMsg('')
    setErr('')
    setForm({ firId: firs[0] ? String(firs[0].id) : '', title: '', officer: OFFICERS[0], priority: 'Normal', deadline: addDays(14) })
    setShowForm(true)
  }

  function submit(e) {
    e.preventDefault()
    setMsg('')
    const fir = firOf(Number(form.firId))
    if (!fir) return setErr('Choose the FIR this investigation is for.')
    if (form.title.trim().length < 3) return setErr('Give the investigation a short title.')
    if (!form.deadline || form.deadline < todayStr()) return setErr('Choose a deadline of today or later.')
    setErr('')
    add('investigations', { firId: fir.id, title: form.title.trim(), officer: form.officer, status: 'Open', priority: form.priority, started: todayStr(), deadline: form.deadline })
    if (fir.status === 'Registered') update('firs', fir.id, { status: 'Under investigation' })
    log(fir.id, 'Investigation', `Investigation opened and assigned to ${form.officer}.`)
    setShowForm(false)
    setMsg(`Investigation created for ${fir.number}.`)
  }

  function change(i, patch, note) {
    update('investigations', i.id, patch)
    log(i.firId, 'Investigation', note)
    setMsg(`${i.title}: ${note}`)
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Investigations</h1>
          <p className="text-sm text-slate-600">Create, assign and update investigations. Open ones come first, by deadline.</p>
        </div>
        {!showForm && (
          <button onClick={openForm} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
            <Plus size={18} /> Create investigation
          </button>
        )}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {showForm && (
        <form onSubmit={submit} noValidate className="mb-5 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">New investigation</h2>
            <button type="button" aria-label="Close" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={18} /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>FIR
              <select className={input} value={form.firId} onChange={set('firId')}>
                {firs.map((f) => <option key={f.id} value={f.id}>{f.number} · {f.offence}</option>)}
              </select>
            </label>
            <label className={label}>Title
              <input className={input} value={form.title} onChange={set('title')} placeholder="e.g. Saddar car theft" />
            </label>
            <label className={label}>Assign to
              <select className={input} value={form.officer} onChange={set('officer')}>
                {OFFICERS.map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
            <label className={label}>Priority
              <select className={input} value={form.priority} onChange={set('priority')}>
                {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
            <label className={label}>Deadline
              <input type="date" className={input} value={form.deadline} min={todayStr()} onChange={set('deadline')} />
            </label>
          </div>
          {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
          <button className="min-h-[44px] rounded-lg bg-[#0B2239] px-6 text-sm font-semibold text-white">Create</button>
        </form>
      )}

      <div className="mb-4 flex flex-col gap-3">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search investigations"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by title, FIR number or officer"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <select aria-label="Status" className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select aria-label="Officer" className={field} value={officer} onChange={(e) => setOfficer(e.target.value)}>
            <option value="">All officers</option>
            {OFFICERS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Briefcase size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No investigations match</p>
          <p className="text-sm text-slate-600">Try different filters, or create a new investigation.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((i) => {
            const due = dueText(i)
            const editing = editId === i.id
            return (
              <li key={i.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{i.title}</div>
                    <div className="text-sm text-slate-600">
                      {firOf(i.firId)?.number} · {i.officer} · <span className={`font-semibold ${priorityStyle[i.priority]}`}>{i.priority}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-slate-600">Deadline {i.deadline} · </span>
                      <span className={`font-semibold ${due.cls}`}>{due.text}</span>
                    </div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[i.status]}`}>{i.status}</span>
                </div>

                {editing ? (
                  <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <label className={label}>Status
                      <select className={input} value={i.status} onChange={(e) => change(i, { status: e.target.value }, `Status changed to ${e.target.value}.`)}>
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </label>
                    <label className={label}>Assigned to
                      <select className={input} value={i.officer} onChange={(e) => change(i, { officer: e.target.value }, `Reassigned to ${e.target.value}.`)}>
                        {OFFICERS.map((o) => <option key={o}>{o}</option>)}
                      </select>
                    </label>
                    <label className={label}>Priority
                      <select className={input} value={i.priority} onChange={(e) => change(i, { priority: e.target.value }, `Priority set to ${e.target.value}.`)}>
                        {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                      </select>
                    </label>
                    <label className={label}>Deadline
                      <input type="date" className={input} value={i.deadline} onChange={(e) => e.target.value && change(i, { deadline: e.target.value }, `Deadline moved to ${e.target.value}.`)} />
                    </label>
                    <button onClick={() => setEditId(null)} className="min-h-[44px] rounded-lg border border-slate-300 text-sm font-semibold text-slate-800 sm:col-span-2">Done</button>
                  </div>
                ) : (
                  <button onClick={() => { setEditId(i.id); setMsg('') }} className="mt-3 min-h-[40px] rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                    Update
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}