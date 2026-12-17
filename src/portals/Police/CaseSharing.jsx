import { useState } from 'react'
import { Share2, Plus, X, ShieldCheck } from 'lucide-react'
import { usePoliceData } from '../../context/PoliceDataContext'
import { todayStr } from '../../utils/dates'

const RECIPIENTS = ['Court', 'Public Prosecution', 'Forensic laboratory', 'Another police station', 'Anti-Corruption Establishment']
const ITEMS = ['FIR copy', 'Statements', 'Evidence list', 'Forensic reports', 'Investigation report', 'Challan']
const STATUSES = ['Pending approval', 'Delivered', 'Revoked']

const statusStyle = {
  'Pending approval': 'bg-amber-50 text-amber-800',
  Delivered: 'bg-emerald-50 text-emerald-800',
  Revoked: 'bg-slate-100 text-slate-600 line-through',
}

const input = 'w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

export default function CaseSharing() {
  const { shares, firs, add, update, log, firOf } = usePoliceData()
  const [status, setStatus] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({})
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const shown = [...shares].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).filter((s) => !status || s.status === status)

  function openForm() {
    setMsg('')
    setErr('')
    setForm({ firId: String(firs[0]?.id || ''), recipient: RECIPIENTS[0], items: [], note: '' })
    setShowForm(true)
  }

  const toggleItem = (it) =>
    setForm((f) => ({ ...f, items: f.items.includes(it) ? f.items.filter((x) => x !== it) : [...f.items, it] }))

  function submit(e) {
    e.preventDefault()
    setMsg('')
    const fir = firOf(Number(form.firId))
    if (!fir) return setErr('Choose an FIR.')
    if (form.items.length === 0) return setErr('Select at least one record to share.')
    if (form.note.trim().length < 5) return setErr('State the purpose of sharing (at least 5 characters).')
    setErr('')
    add('shares', { firId: fir.id, recipient: form.recipient, items: form.items.join(', '), note: form.note.trim(), date: todayStr(), status: 'Pending approval' })
    log(fir.id, 'Note', `Sharing with ${form.recipient} requested: ${form.items.join(', ')}.`)
    setShowForm(false)
    setMsg(`Request to share ${fir.number} with ${form.recipient} is waiting for approval.`)
  }

  function approve(s) {
    if (!window.confirm(`Approve sharing these records with ${s.recipient}?`)) return
    update('shares', s.id, { status: 'Delivered', date: todayStr() })
    log(s.firId, 'Note', `Records shared with ${s.recipient}: ${s.items}.`)
    // Sending a challan to the court moves the FIR to the trial stage.
    if (s.recipient === 'Court' && s.items.includes('Challan')) {
      update('firs', s.firId, { status: 'Challan submitted' })
      log(s.firId, 'Challan', 'Challan submitted to the court.')
    }
    setMsg(`Shared with ${s.recipient}.`)
  }

  function revoke(s) {
    if (!window.confirm(`Revoke access for ${s.recipient}?`)) return
    update('shares', s.id, { status: 'Revoked' })
    log(s.firId, 'Note', `Access for ${s.recipient} revoked.`)
    setMsg(`Access for ${s.recipient} revoked.`)
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Authorized Case Sharing</h1>
          <p className="text-sm text-slate-600">Share approved records with permitted departments. Every share needs approval and is logged.</p>
        </div>
        {!showForm && (
          <button onClick={openForm} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
            <Plus size={18} /> New share
          </button>
        )}
      </div>

      <div className="mb-4 grid grid-cols-3 gap-3">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatus(status === s ? '' : s)}
            aria-pressed={status === s}
            className={`rounded-xl border p-4 text-start ${status === s ? 'border-teal-600 bg-teal-50' : 'border-slate-200 bg-white'}`}
          >
            <div className="text-2xl font-bold text-teal-700">{shares.filter((x) => x.status === s).length}</div>
            <div className="text-sm text-slate-600">{s}</div>
          </button>
        ))}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {showForm && (
        <form onSubmit={submit} noValidate className="mb-5 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Share records</h2>
            <button type="button" aria-label="Close" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={18} /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>FIR
              <select className={`${input} h-11`} value={form.firId} onChange={(e) => setForm({ ...form, firId: e.target.value })}>
                {firs.map((f) => <option key={f.id} value={f.id}>{f.number} · {f.offence}</option>)}
              </select>
            </label>
            <label className={label}>Share with
              <select className={`${input} h-11`} value={form.recipient} onChange={(e) => setForm({ ...form, recipient: e.target.value })}>
                {RECIPIENTS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Records to share</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {ITEMS.map((it) => (
                <label key={it} className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3 text-sm">
                  <input type="checkbox" className="h-4 w-4" checked={form.items.includes(it)} onChange={() => toggleItem(it)} />
                  {it}
                </label>
              ))}
            </div>
          </fieldset>
          <label className={label}>Purpose
            <textarea className={`${input} min-h-[80px] py-2.5`} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="e.g. Submission of challan for trial" />
          </label>
          {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
          <button className="min-h-[44px] rounded-lg bg-[#0B2239] px-6 text-sm font-semibold text-white">Send for approval</button>
        </form>
      )}

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Share2 size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">Nothing shared here</p>
          <p className="text-sm text-slate-600">Shares you request will appear here.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((s) => (
            <li key={s.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{firOf(s.firId)?.number} → {s.recipient}</div>
                  <div className="text-sm text-slate-600">{s.date}</div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[s.status]}`}>{s.status}</span>
              </div>
              <p className="mt-2 text-sm text-slate-800"><span className="font-semibold">Records:</span> {s.items}</p>
              <p className="text-sm text-slate-800"><span className="font-semibold">Purpose:</span> {s.note}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {s.status === 'Pending approval' && (
                  <button onClick={() => approve(s)} className="flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-700 px-3 text-sm font-semibold text-white">
                    <ShieldCheck size={16} /> Approve and share
                  </button>
                )}
                {s.status !== 'Revoked' && (
                  <button onClick={() => revoke(s)} className="min-h-[40px] rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50">
                    {s.status === 'Delivered' ? 'Revoke access' : 'Cancel'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs text-slate-600">Demo: approval is by the signed-in officer. In the real system the SHO or a supervisor approves.</p>
    </div>
  )
}