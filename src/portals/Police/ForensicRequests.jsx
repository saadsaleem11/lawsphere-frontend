import { useState } from 'react'
import { FlaskConical, Plus, X } from 'lucide-react'
import { usePoliceData } from '../../context/PoliceDataContext'
import { todayStr } from '../../utils/dates'

const LABS = ['Punjab Forensic Science Agency', 'FIA Cyber Crime Lab', 'National Forensic Science Agency']
const EXAMS = ['DNA and blood grouping', 'Fingerprints', 'Firearms and ballistics', 'Digital forensics (phone)', 'Toxicology', 'Questioned documents']
const FLOW = ['Submitted', 'Received', 'Under examination', 'Report ready']

const statusStyle = {
  Submitted: 'bg-slate-100 text-slate-700',
  Received: 'bg-indigo-50 text-indigo-800',
  'Under examination': 'bg-amber-50 text-amber-800',
  'Report ready': 'bg-emerald-50 text-emerald-800',
}

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'
const input = 'w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

export default function ForensicRequests() {
  const { requests, evidence, firs, add, update, log, codes, firOf } = usePoliceData()
  const [status, setStatus] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({})
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const evOf = (id) => evidence.find((e) => e.id === id)

  const shown = [...requests].sort((a, b) => b.sent.localeCompare(a.sent)).filter((r) => !status || r.status === status)
  const available = evidence.filter((e) => e.firId === Number(form.firId) && e.status === 'In custody')

  function openForm() {
    setMsg('')
    setErr('')
    const withEvidence = firs.find((f) => evidence.some((e) => e.firId === f.id && e.status === 'In custody'))
    setForm({ firId: String((withEvidence || firs[0])?.id || ''), ids: [], exam: EXAMS[0], lab: LABS[0], priority: 'Normal', note: '' })
    setShowForm(true)
  }

  function toggleItem(id) {
    setForm((f) => ({ ...f, ids: f.ids.includes(id) ? f.ids.filter((x) => x !== id) : [...f.ids, id] }))
  }

  function submit(e) {
    e.preventDefault()
    setMsg('')
    const fir = firOf(Number(form.firId))
    if (!fir) return setErr('Choose an FIR.')
    if (form.ids.length === 0) return setErr('Select at least one evidence item to send.')
    setErr('')
    const code = codes.request()
    add('requests', { code, firId: fir.id, evidenceIds: form.ids, exam: form.exam, lab: form.lab, priority: form.priority, note: form.note.trim(), sent: todayStr(), status: 'Submitted', report: '' })
    form.ids.forEach((id) =>
      update('evidence', id, (x) => ({
        status: 'Sent to forensic',
        location: form.lab,
        custody: [...x.custody, { id: Date.now() + id, date: todayStr(), from: x.location, to: form.lab, note: `Sent with forensic request ${code}.` }],
      })),
    )
    log(fir.id, 'Forensic', `${form.ids.length} item${form.ids.length === 1 ? '' : 's'} sent to ${form.lab} for ${form.exam} (${code}).`)
    setShowForm(false)
    setMsg(`${code} submitted to ${form.lab}.`)
  }

  // Demo only: until the Forensic portal is built, this moves a request one step along so the flow can be shown.
  function advance(r) {
    const nextStatus = FLOW[FLOW.indexOf(r.status) + 1]
    if (!nextStatus) return
    const patch = { status: nextStatus }
    if (nextStatus === 'Report ready') patch.report = `Examination of ${r.exam.toLowerCase()} completed. Findings attached for the investigating officer. (Demo report)`
    update('requests', r.id, patch)
    log(r.firId, 'Forensic', `${r.code}: ${nextStatus}.`)
    setMsg(`${r.code} is now “${nextStatus}”.`)
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Forensic Requests</h1>
          <p className="text-sm text-slate-600">Send evidence to a laboratory and follow each examination until its report is ready.</p>
        </div>
        {!showForm && (
          <button onClick={openForm} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
            <Plus size={18} /> Request forensic analysis
          </button>
        )}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {FLOW.map((s) => (
          <button
            key={s}
            onClick={() => setStatus(status === s ? '' : s)}
            aria-pressed={status === s}
            className={`rounded-xl border p-4 text-start ${status === s ? 'border-teal-600 bg-teal-50' : 'border-slate-200 bg-white'}`}
          >
            <div className="text-2xl font-bold text-teal-700">{requests.filter((r) => r.status === s).length}</div>
            <div className="text-sm text-slate-600">{s}</div>
          </button>
        ))}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {showForm && (
        <form onSubmit={submit} noValidate className="mb-5 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">New forensic request <span className="font-normal text-slate-600">({codes.request()})</span></h2>
            <button type="button" aria-label="Close" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={18} /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>FIR
              <select className={`${input} h-11`} value={form.firId} onChange={(e) => setForm({ ...form, firId: e.target.value, ids: [] })}>
                {firs.map((f) => <option key={f.id} value={f.id}>{f.number} · {f.offence}</option>)}
              </select>
            </label>
            <label className={label}>Examination
              <select className={`${input} h-11`} value={form.exam} onChange={set('exam')}>
                {EXAMS.map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
            <label className={label}>Laboratory
              <select className={`${input} h-11`} value={form.lab} onChange={set('lab')}>
                {LABS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
            <label className={label}>Priority
              <select className={`${input} h-11`} value={form.priority} onChange={set('priority')}>
                <option>Normal</option>
                <option>Urgent</option>
              </select>
            </label>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Evidence to send</legend>
            {available.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">This FIR has no evidence in police custody. Register it in Evidence Management first.</p>
            ) : (
              <div className="space-y-2">
                {available.map((ev) => (
                  <label key={ev.id} className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3 text-sm">
                    <input type="checkbox" className="h-4 w-4" checked={form.ids.includes(ev.id)} onChange={() => toggleItem(ev.id)} />
                    <span><span className="font-semibold">{ev.code}</span> · {ev.item} · {ev.type}</span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>

          <label className={label}>Instructions for the lab (optional)
            <textarea className={`${input} min-h-[80px] py-2.5`} value={form.note} onChange={set('note')} placeholder="e.g. Compare with the blood sample of the accused" />
          </label>
          {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
          <button className="min-h-[44px] rounded-lg bg-[#0B2239] px-6 text-sm font-semibold text-white">Submit request</button>
        </form>
      )}

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <FlaskConical size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No forensic requests here</p>
          <p className="text-sm text-slate-600">Requests you submit will appear here.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((r) => {
            const step = FLOW.indexOf(r.status)
            return (
              <li key={r.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{r.code} · {r.exam}</div>
                    <div className="text-sm text-slate-600">
                      {firOf(r.firId)?.number} · {r.lab} · sent {r.sent}
                      {r.priority === 'Urgent' && <span className="font-semibold text-red-700"> · Urgent</span>}
                    </div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[r.status]}`}>{r.status}</span>
                </div>

                <ol className="mt-3 grid grid-cols-4 gap-1" aria-label="Progress">
                  {FLOW.map((s, i) => (
                    <li key={s} className="text-center text-[11px] text-slate-600">
                      <div className={`mb-1 h-1.5 rounded-full ${i <= step ? 'bg-teal-600' : 'bg-slate-200'}`} />
                      {s}
                    </li>
                  ))}
                </ol>

                {r.evidenceIds.length > 0 && (
                  <p className="mt-3 text-sm text-slate-700">
                    <span className="font-semibold">Evidence:</span> {r.evidenceIds.map((id) => evOf(id)?.code).filter(Boolean).join(', ')}
                  </p>
                )}
                {r.note && <p className="mt-1 text-sm text-slate-700"><span className="font-semibold">Instructions:</span> {r.note}</p>}
                {r.report && (
                  <div className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
                    <span className="font-semibold">Report: </span>{r.report}
                  </div>
                )}

                {r.status !== 'Report ready' && (
                  <button onClick={() => advance(r)} className="mt-3 min-h-[40px] rounded-lg border border-dashed border-slate-400 px-3 text-sm text-slate-700 hover:bg-slate-50">
                    Demo: move to “{FLOW[step + 1]}”
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-4 text-xs text-slate-600">The demo button stands in for the lab until the Forensic portal is connected.</p>
    </div>
  )
}