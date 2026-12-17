import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Microscope } from 'lucide-react'
import { useForensicData, ANALYSTS } from '../../context/ForensicDataContext'
import { daysUntil, todayStr } from '../../utils/dates'

const TESTS = ['DNA profiling', 'Blood grouping', 'Fingerprint comparison', 'Ballistics comparison', 'Phone data extraction', 'Toxicology screen', 'Handwriting comparison', 'Microscopy']
const STATUSES = ['Not started', 'In progress', 'Completed']
const statusStyle = {
  'Not started': 'bg-slate-100 text-slate-700',
  'In progress': 'bg-amber-50 text-amber-800',
  Completed: 'bg-emerald-50 text-emerald-800',
}

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'
const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

function dueText(date) {
  const d = daysUntil(date)
  if (d < 0) return { text: `${-d} day${d === -1 ? '' : 's'} overdue`, cls: 'text-red-700' }
  if (d === 0) return { text: 'Due today', cls: 'text-red-700' }
  return { text: `Due in ${d} day${d === 1 ? '' : 's'}`, cls: d <= 3 ? 'text-amber-700' : 'text-slate-600' }
}

export default function Examinations() {
  const { cases, evOf, assign, setExamStatus } = useForensicData()
  const [analyst, setAnalyst] = useState('')
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({})
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const active = cases
    .filter((c) => c.stage === 'Examination')
    .filter((c) => !analyst || c.lab.analyst === analyst)
    .sort((a, b) => (a.lab.due || '').localeCompare(b.lab.due || ''))

  function startEdit(c) {
    setMsg('')
    setErr('')
    setEditId(c.id)
    setForm({ analyst: c.lab.analyst || ANALYSTS[0], tests: c.lab.tests || [], due: c.lab.due || todayStr() })
  }

  const toggleTest = (t) => setForm((f) => ({ ...f, tests: f.tests.includes(t) ? f.tests.filter((x) => x !== t) : [...f.tests, t] }))

  function save(c) {
    if (form.tests.length === 0) return setErr('Choose at least one test.')
    if (!form.due) return setErr('Choose a due date.')
    setErr('')
    assign(c, form)
    setEditId(null)
    setMsg(`${c.code} assigned to ${form.analyst}.`)
  }

  function changeStatus(c, s) {
    if (s !== 'Not started' && !c.lab.analyst) return setMsg(`Assign ${c.code} to an analyst first.`)
    setExamStatus(c, s)
    setMsg(`${c.code}: examination ${s.toLowerCase()}.`)
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Examinations</h1>
      <p className="mb-4 text-sm text-slate-600">Assign analysts and tests, and track each examination until it is ready for a report.</p>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select aria-label="Analyst" className={field} value={analyst} onChange={(e) => setAnalyst(e.target.value)}>
          <option value="">All analysts</option>
          {ANALYSTS.map((a) => <option key={a}>{a}</option>)}
        </select>
        <span className="text-sm text-slate-600">{active.length} examination{active.length === 1 ? '' : 's'} open</span>
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {active.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Microscope size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No open examinations</p>
          <p className="text-sm text-slate-600">Receive a request in Examination Requests to start one.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {active.map((c) => {
            const due = dueText(c.lab.due)
            const items = Object.keys(c.lab.items || {}).map((id) => ({ ev: evOf(Number(id)), li: c.lab.items[id] }))
            return (
              <li key={c.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{c.code} · {c.exam}</div>
                    <div className="text-sm text-slate-600">
                      {c.lab.analyst || <span className="font-semibold text-amber-700">Not assigned</span>} · received {c.lab.received} ·{' '}
                      <span className={`font-semibold ${due.cls}`}>{due.text}</span>
                    </div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[c.lab.examStatus]}`}>{c.lab.examStatus}</span>
                </div>

                <div className="mt-3 text-sm text-slate-700">
                  <span className="font-semibold">Items:</span> {items.map((x) => `${x.li.labNo} (${x.ev?.item})`).join(', ') || 'None'}
                </div>
                <div className="text-sm text-slate-700">
                  <span className="font-semibold">Tests:</span> {c.lab.tests?.length ? c.lab.tests.join(', ') : 'Not chosen yet'}
                </div>
                {c.lab.notes && <div className="text-sm text-slate-700"><span className="font-semibold">Notes:</span> {c.lab.notes}</div>}

                {editId === c.id ? (
                  <div className="mt-4 space-y-3 rounded-lg bg-slate-50 p-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className={label}>Analyst
                        <select className={input} value={form.analyst} onChange={(e) => setForm({ ...form, analyst: e.target.value })}>
                          {ANALYSTS.map((a) => <option key={a}>{a}</option>)}
                        </select>
                      </label>
                      <label className={label}>Due date
                        <input type="date" className={input} value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} />
                      </label>
                    </div>
                    <fieldset>
                      <legend className="mb-2 text-sm font-semibold">Tests</legend>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {TESTS.map((t) => (
                          <label key={t} className="flex min-h-[40px] cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 text-sm">
                            <input type="checkbox" className="h-4 w-4" checked={form.tests.includes(t)} onChange={() => toggleTest(t)} />
                            {t}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
                    <div className="flex gap-2">
                      <button onClick={() => save(c)} className="min-h-[44px] rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white">Save</button>
                      <button onClick={() => { setEditId(null); setErr('') }} className="min-h-[44px] rounded-lg px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button onClick={() => startEdit(c)} className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                      {c.lab.analyst ? 'Change assignment' : 'Assign analyst'}
                    </button>
                    <label className="flex items-center gap-2 text-sm font-semibold">Status
                      <select className={field} value={c.lab.examStatus} onChange={(e) => changeStatus(c, e.target.value)}>
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </label>
                    {c.lab.examStatus === 'Completed' && (
                      <Link to="/forensic/reports" className="min-h-[40px] rounded-lg bg-[#0B2239] px-3 py-2.5 text-sm font-semibold text-white">
                        Prepare report
                      </Link>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}