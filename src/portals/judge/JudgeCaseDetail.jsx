import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, FileText } from 'lucide-react'
import { useJudgeData } from '../../context/JudgeDataContext'
import { niceDate, todayStr } from '../../utils/dates'
import { statusStyle } from './AssignedCases'
import UnifiedCaseFile from '../casefile/UnifiedCaseFile'

const evStyle = {
  Filed: 'bg-slate-100 text-slate-700',
  Hearing: 'bg-teal-50 text-teal-800',
  Note: 'bg-amber-50 text-amber-800',
  Order: 'bg-indigo-50 text-indigo-800',
  Judgment: 'bg-emerald-50 text-emerald-800',
}

const input = 'w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'

function Card({ title, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export default function JudgeCaseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { cases, orders, setHearing, addNote, reserve, issueOrder } = useJudgeData()
  const c = cases.find((x) => x.id === Number(id))

  const [date, setDate] = useState(c?.nextHearing || '')
  const [note, setNote] = useState('')
  const [form, setForm] = useState({ kind: 'Order', title: '', text: '' })
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const back = (
    <button onClick={() => navigate('/judge/assigned')} className="mb-3 flex min-h-[44px] items-center gap-2 text-sm font-semibold text-teal-700">
      <ArrowLeft size={16} /> Assigned cases
    </button>
  )

  if (!c) {
    return (
      <div>
        {back}
        <div role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">Case not found.</div>
      </div>
    )
  }

  const decided = c.status === 'Decided'
  const caseOrders = orders.filter((o) => o.caseId === c.id).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
  const history = [...c.history].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

  function saveHearing() {
    setMsg('')
    if (date && date < todayStr()) return setErr('Choose today or a future date.')
    setErr('')
    setHearing(c.id, date)
    setMsg('Hearing date saved.')
  }

  function saveNote() {
    setMsg('')
    if (note.trim().length < 3) return setErr('Write a short note first.')
    setErr('')
    addNote(c.id, note.trim())
    setNote('')
    setMsg('Note added to the case history.')
  }

  function submitOrder(e) {
    e.preventDefault()
    setMsg('')
    if (form.title.trim().length < 3) return setErr('Give the order a short title.')
    if (form.text.trim().length < 10) return setErr('Write the text of the order (at least 10 characters).')
    if (form.kind === 'Judgment' && !window.confirm('Issuing a judgment closes this case. Continue?')) return
    setErr('')
    issueOrder({ caseId: c.id, kind: form.kind, title: form.title.trim(), text: form.text.trim() })
    setForm({ kind: 'Order', title: '', text: '' })
    setMsg(`${form.kind} recorded.`)
  }

  function doReserve() {
    if (!window.confirm('Mark this case as reserved for judgment?')) return
    reserve(c.id)
    setDate('')
    setMsg('Marked as reserved for judgment.')
  }

  return (
    <div className="max-w-4xl">
      {back}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{c.title}</h1>
          <p className="text-sm text-slate-600">{c.number} · {c.type} · Filed {c.filed}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm ${statusStyle[c.status]}`}>{c.status}</span>
      </div>

      {err && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card title="Summary">
            <p className="text-sm text-slate-800">{c.summary}</p>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-slate-600">Petitioner / State</dt><dd className="font-semibold">{c.petitioner}</dd></div>
              <div><dt className="text-slate-600">Respondent / Accused</dt><dd className="font-semibold">{c.respondent}</dd></div>
            </dl>
          </Card>

          <UnifiedCaseFile courtNo={c.number} />

          <Card title={`Documents (${c.documents.length})`}>
            <ul className="divide-y divide-slate-100">
              {c.documents.map((d) => (
                <li key={d.id} className="flex items-start gap-3 py-2.5 text-sm">
                  <FileText size={18} className="mt-0.5 shrink-0 text-slate-500" />
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{d.name}</div>
                    <div className="text-slate-600">{d.kind} · {d.filedBy} · {d.date} · {d.sizeKb} KB</div>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-slate-600">Demo: file previews need the backend.</p>
          </Card>

          <Card title="Orders and judgments">
            {caseOrders.length === 0 ? (
              <p className="text-sm text-slate-600">None issued yet.</p>
            ) : (
              <ul className="space-y-3">
                {caseOrders.map((o) => (
                  <li key={o.id} className="rounded-lg bg-slate-50 p-3 text-sm">
                    <div className="font-semibold">{o.title}</div>
                    <div className="text-slate-600">{o.kind} · {o.date}</div>
                    <p className="mt-1 whitespace-pre-wrap break-words text-slate-800">{o.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Case history">
            <ol className="space-y-3">
              {history.map((h) => (
                <li key={h.id} className="flex items-start gap-3 text-sm">
                  <span className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-xs ${evStyle[h.type]}`}>{h.type}</span>
                  <div>
                    <div>{h.text}</div>
                    <div className="text-xs text-slate-600">{h.date}</div>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-5">
          {decided ? (
            <Card title="Case decided">
              <p className="text-sm text-slate-700">This case has been decided. Hearings and new orders are closed.</p>
            </Card>
          ) : (
            <>
              <Card title="Next hearing">
                <p className="mb-2 text-sm text-slate-700">{c.nextHearing ? niceDate(c.nextHearing) : 'No hearing fixed.'}</p>
                <label htmlFor="hd" className="text-sm font-semibold">Fix or change the date</label>
                <input id="hd" type="date" className={`${input} mt-1 h-11`} value={date} min={todayStr()} onChange={(e) => setDate(e.target.value)} />
                <button onClick={saveHearing} className="mt-3 min-h-[44px] w-full rounded-lg bg-teal-700 text-sm font-semibold text-white">Save date</button>
                {c.status !== 'Reserved for judgment' && (
                  <button onClick={doReserve} className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-300 text-sm font-semibold text-slate-800">Reserve judgment</button>
                )}
              </Card>

              <Card title="Add a note">
                <label htmlFor="nt" className="sr-only">Note</label>
                <textarea id="nt" className={`${input} min-h-[88px] py-2.5`} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Record what happened or what is needed" />
                <button onClick={saveNote} className="mt-3 min-h-[44px] w-full rounded-lg border border-slate-300 text-sm font-semibold text-slate-800">Add to history</button>
              </Card>

              <Card title="Issue an order or judgment">
                <form onSubmit={submitOrder} className="space-y-3" noValidate>
                  <div>
                    <label htmlFor="ok" className="text-sm font-semibold">Type</label>
                    <select id="ok" className={`${input} mt-1 h-11`} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                      <option>Order</option>
                      <option>Interim order</option>
                      <option>Judgment</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ot" className="text-sm font-semibold">Title</label>
                    <input id="ot" className={`${input} mt-1 h-11`} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="ox" className="text-sm font-semibold">Text</label>
                    <textarea id="ox" className={`${input} mt-1 min-h-[110px] py-2.5`} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
                  </div>
                  <button className="min-h-[44px] w-full rounded-lg bg-[#0B2239] text-sm font-semibold text-white">Record</button>
                </form>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  )
}