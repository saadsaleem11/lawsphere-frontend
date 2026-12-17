import { useState } from 'react'
import { ClipboardList, Plus, Search, X } from 'lucide-react'
import { usePoliceData } from '../../context/PoliceDataContext'
import { todayStr } from '../../utils/dates'

const STATUSES = ['Registered', 'Under investigation', 'Challan submitted', 'Closed']
const statusStyle = {
  Registered: 'bg-slate-100 text-slate-700',
  'Under investigation': 'bg-amber-50 text-amber-800',
  'Challan submitted': 'bg-teal-50 text-teal-800',
  Closed: 'bg-emerald-50 text-emerald-800',
}

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'
const input = 'w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'
const blank = { station: 'PS City, Rawalpindi', offence: '', sections: '', place: '', complainant: '', phone: '', summary: '' }

export default function FirManagement() {
  const { firs, persons, add, update, log, codes } = usePoliceData()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [openId, setOpenId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(blank)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const text = q.trim().toLowerCase()
  const shown = [...firs]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((f) => !status || f.status === status)
    .filter((f) => !text || `${f.number} ${f.offence} ${f.sections} ${f.place} ${f.station}`.toLowerCase().includes(text))

  function submit(e) {
    e.preventDefault()
    setMsg('')
    if (form.offence.trim().length < 3) return setErr('Enter the offence, for example Robbery.')
    if (form.sections.trim().length < 3) return setErr('Enter the law sections, for example PPC 392.')
    if (form.place.trim().length < 2) return setErr('Enter the place of occurrence.')
    if (form.complainant.trim().length < 3) return setErr('Enter the complainant’s name.')
    if (form.summary.trim().length < 10) return setErr('Write a short summary of the complaint (at least 10 characters).')
    setErr('')
    const number = codes.fir()
    const fir = add('firs', {
      number, station: form.station.trim(), date: todayStr(), offence: form.offence.trim(), sections: form.sections.trim(),
      place: form.place.trim(), status: 'Registered', summary: form.summary.trim(),
    })
    add('persons', { firId: fir.id, name: form.complainant.trim(), role: 'Complainant', phone: form.phone.trim(), status: '', statement: form.summary.trim() })
    log(fir.id, 'FIR', 'FIR registered.')
    setForm(blank)
    setShowForm(false)
    setOpenId(fir.id)
    setMsg(`${number} registered.`)
  }

  function changeStatus(f, value) {
    update('firs', f.id, { status: value })
    log(f.id, 'Status', `FIR status changed to ${value}.`)
    setMsg(`${f.number} is now “${value}”.`)
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">FIR Management</h1>
          <p className="text-sm text-slate-600">Register and manage First Information Reports.</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setMsg(''); setErr('') }} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
            <Plus size={18} /> Register FIR
          </button>
        )}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {showForm && (
        <form onSubmit={submit} noValidate className="mb-5 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Register a new FIR <span className="font-normal text-slate-600">({codes.fir()})</span></h2>
            <button type="button" aria-label="Close" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={18} /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Police station
              <input className={`${input} h-11`} value={form.station} onChange={set('station')} />
            </label>
            <label className={label}>Offence
              <input className={`${input} h-11`} value={form.offence} onChange={set('offence')} placeholder="e.g. Robbery" />
            </label>
            <label className={label}>Law sections
              <input className={`${input} h-11`} value={form.sections} onChange={set('sections')} placeholder="e.g. PPC 392" />
            </label>
            <label className={label}>Place of occurrence
              <input className={`${input} h-11`} value={form.place} onChange={set('place')} placeholder="e.g. Main Bazaar" />
            </label>
            <label className={label}>Complainant’s name
              <input className={`${input} h-11`} value={form.complainant} onChange={set('complainant')} />
            </label>
            <label className={label}>Complainant’s phone (optional)
              <input className={`${input} h-11`} value={form.phone} onChange={set('phone')} inputMode="tel" dir="ltr" placeholder="0300-1234567" />
            </label>
          </div>
          <label className={label}>Summary of the complaint
            <textarea className={`${input} min-h-[110px] py-2.5`} value={form.summary} onChange={set('summary')} />
          </label>
          {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
          <button className="min-h-[44px] rounded-lg bg-[#0B2239] px-6 text-sm font-semibold text-white">Register FIR</button>
        </form>
      )}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search FIRs"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by FIR number, offence, section or place"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select aria-label="Status" className={`${field} h-11`} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <ClipboardList size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No FIRs match</p>
          <p className="text-sm text-slate-600">Try different filters, or register a new FIR.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((f) => {
            const open = openId === f.id
            const people = persons.filter((p) => p.firId === f.id)
            return (
              <li key={f.id} className="rounded-xl border border-slate-200 bg-white">
                <button onClick={() => setOpenId(open ? null : f.id)} aria-expanded={open} className="w-full p-5 text-start">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold">{f.number} · {f.offence}</div>
                      <div className="text-sm text-slate-600">{f.sections} · {f.station} · {f.date}</div>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[f.status]}`}>{f.status}</span>
                  </div>
                </button>
                {open && (
                  <div className="space-y-3 border-t border-slate-100 p-5 text-sm">
                    <p className="text-slate-800">{f.summary}</p>
                    <div className="text-slate-700"><span className="font-semibold">Place:</span> {f.place}</div>
                    <div className="text-slate-700">
                      <span className="font-semibold">Persons:</span>{' '}
                      {people.length === 0 ? 'None recorded' : people.map((p) => `${p.name} (${p.role})`).join(', ')}
                    </div>
                    <label className="flex flex-wrap items-center gap-2 font-semibold">Status
                      <select className={field} value={f.status} onChange={(e) => changeStatus(f, e.target.value)}>
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </label>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-4 text-xs text-slate-600">Sample records for demonstration.</p>
    </div>
  )
}                                                