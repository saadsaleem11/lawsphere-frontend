import { useState } from 'react'
import { Activity, Plus, X } from 'lucide-react'
import { usePoliceData } from '../../context/PoliceDataContext'
import { niceDate, todayStr } from '../../utils/dates'

const TYPES = ['FIR', 'Investigation', 'Statement', 'Arrest', 'Evidence', 'Forensic', 'Raid', 'Challan', 'Status', 'Person', 'Note']

const typeStyle = {
  FIR: 'bg-slate-100 text-slate-700',
  Investigation: 'bg-teal-50 text-teal-800',
  Statement: 'bg-sky-50 text-sky-800',
  Arrest: 'bg-red-50 text-red-800',
  Evidence: 'bg-amber-50 text-amber-800',
  Forensic: 'bg-indigo-50 text-indigo-800',
  Challan: 'bg-emerald-50 text-emerald-800',
}

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'
const input = 'w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

export default function CaseProgress() {
  const { progress, firs, persons, evidence, requests, investigations, add, firOf } = usePoliceData()
  const [firId, setFirId] = useState('')
  const [type, setType] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({})
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const fir = firOf(Number(firId))

  const shown = [...progress]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .filter((p) => !firId || p.firId === Number(firId))
    .filter((p) => !type || p.type === type)

  const groups = []
  shown.forEach((p) => {
    const last = groups[groups.length - 1]
    if (last && last.date === p.date) last.items.push(p)
    else groups.push({ date: p.date, items: [p] })
  })

  function openForm() {
    setMsg('')
    setErr('')
    setForm({ firId: firId || String(firs[0]?.id || ''), type: 'Note', text: '', date: todayStr() })
    setShowForm(true)
  }

  function submit(e) {
    e.preventDefault()
    setMsg('')
    const target = firOf(Number(form.firId))
    if (!target) return setErr('Choose an FIR.')
    if (form.text.trim().length < 5) return setErr('Describe the milestone (at least 5 characters).')
    if (!form.date || form.date > todayStr()) return setErr('The date cannot be in the future.')
    setErr('')
    add('progress', { firId: target.id, type: form.type, text: form.text.trim(), date: form.date })
    setShowForm(false)
    setMsg(`Milestone added to ${target.number}.`)
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Case Progress</h1>
          <p className="text-sm text-slate-600">Investigation milestones and updates, newest first. Actions on other pages are added here automatically.</p>
        </div>
        {!showForm && (
          <button onClick={openForm} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
            <Plus size={18} /> Add milestone
          </button>
        )}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {showForm && (
        <form onSubmit={submit} noValidate className="mb-5 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Add a milestone</h2>
            <button type="button" aria-label="Close" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={18} /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className={label}>FIR
              <select className={`${input} h-11`} value={form.firId} onChange={set('firId')}>
                {firs.map((f) => <option key={f.id} value={f.id}>{f.number}</option>)}
              </select>
            </label>
            <label className={label}>Type
              <select className={`${input} h-11`} value={form.type} onChange={set('type')}>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className={label}>Date
              <input type="date" className={`${input} h-11`} value={form.date} max={todayStr()} onChange={set('date')} />
            </label>
          </div>
          <label className={label}>What happened
            <textarea className={`${input} min-h-[90px] py-2.5`} value={form.text} onChange={set('text')} placeholder="e.g. Raid conducted at the suspect’s house. Motorcycle recovered." />
          </label>
          {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
          <button className="min-h-[44px] rounded-lg bg-[#0B2239] px-6 text-sm font-semibold text-white">Add milestone</button>
        </form>
      )}

      <div className="mb-4 flex flex-wrap gap-3">
        <select aria-label="FIR" className={field} value={firId} onChange={(e) => setFirId(e.target.value)}>
          <option value="">All FIRs</option>
          {firs.map((f) => <option key={f.id} value={f.id}>{f.number} · {f.offence}</option>)}
        </select>
        <select aria-label="Type" className={field} value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      {fir && (
        <section className="mb-5 rounded-xl border border-slate-200 bg-white p-5">
          <div className="font-semibold">{fir.number} · {fir.offence} ({fir.sections})</div>
          <div className="mb-3 text-sm text-slate-600">{fir.station} · registered {fir.date} · {fir.status}</div>
          <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            {[
              ['Persons', persons.filter((p) => p.firId === fir.id).length],
              ['Evidence items', evidence.filter((e) => e.firId === fir.id).length],
              ['Forensic requests', requests.filter((r) => r.firId === fir.id).length],
              ['Investigations', investigations.filter((i) => i.firId === fir.id).length],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-slate-50 p-3">
                <div className="text-xl font-bold text-teal-700">{v}</div>
                <div className="text-slate-600">{k}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {groups.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Activity size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No milestones match</p>
          <p className="text-sm text-slate-600">Try different filters, or add a milestone.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map((g) => (
            <section key={g.date}>
              <h2 className="mb-2 text-sm font-semibold text-slate-700">{niceDate(g.date)}</h2>
              <ol className="space-y-2 border-s-2 border-slate-200 ps-4">
                {g.items.map((p) => (
                  <li key={p.id} className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs ${typeStyle[p.type] || 'bg-slate-100 text-slate-700'}`}>{p.type}</span>
                      {!firId && <span className="font-semibold text-slate-700">{firOf(p.firId)?.number}</span>}
                    </div>
                    <p className="mt-1.5 text-slate-800">{p.text}</p>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}