import { useState } from 'react'
import { Package, Plus, Search, X, ArrowRight } from 'lucide-react'
import { usePoliceData } from '../../context/PoliceDataContext'
import { todayStr } from '../../utils/dates'

const TYPES = ['Weapon', 'Biological', 'Digital', 'Document', 'Vehicle', 'Other']
const STATUSES = ['In custody', 'Sent to forensic', 'Returned']
const STORE = 'PS City store room'

const statusStyle = {
  'In custody': 'bg-slate-100 text-slate-700',
  'Sent to forensic': 'bg-amber-50 text-amber-800',
  Returned: 'bg-emerald-50 text-emerald-800',
}

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'
const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

export default function EvidenceManagement() {
  const { evidence, firs, add, update, log, codes, firOf } = usePoliceData()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')
  const [openId, setOpenId] = useState(null)
  const [moveId, setMoveId] = useState(null)
  const [move, setMove] = useState({ to: '', note: '' })
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({})
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const text = q.trim().toLowerCase()
  const shown = [...evidence]
    .sort((a, b) => b.collectedOn.localeCompare(a.collectedOn))
    .filter((e) => !status || e.status === status)
    .filter((e) => !type || e.type === type)
    .filter((e) => !text || `${e.code} ${e.item} ${e.location} ${firOf(e.firId)?.number || ''}`.toLowerCase().includes(text))

  function openForm() {
    setMsg('')
    setErr('')
    setForm({ firId: firs[0] ? String(firs[0].id) : '', item: '', type: 'Other', collectedBy: 'Insp. Bilal', from: 'Crime scene', note: '' })
    setShowForm(true)
  }

  function submit(e) {
    e.preventDefault()
    setMsg('')
    const fir = firOf(Number(form.firId))
    if (!fir) return setErr('Choose the FIR this evidence belongs to.')
    if (form.item.trim().length < 3) return setErr('Describe the evidence item.')
    if (form.from.trim().length < 2) return setErr('Enter where the item was collected from.')
    setErr('')
    const code = codes.evidence()
    add('evidence', {
      code, firId: fir.id, item: form.item.trim(), type: form.type, collectedBy: form.collectedBy.trim() || 'Officer',
      collectedOn: todayStr(), location: STORE, status: 'In custody',
      custody: [{ id: Date.now(), date: todayStr(), from: form.from.trim(), to: STORE, note: form.note.trim() || 'Sealed and registered.' }],
    })
    log(fir.id, 'Evidence', `${form.item.trim()} collected and registered as ${code}.`)
    setShowForm(false)
    setMsg(`${code} registered and placed in the ${STORE}.`)
  }

  function startMove(e) {
    setMsg('')
    setErr('')
    setMoveId(e.id)
    setOpenId(e.id)
    setMove({ to: '', note: '' })
  }

  function doMove(ev) {
    if (move.to.trim().length < 2) return setErr('Enter where the evidence is being moved to.')
    setErr('')
    const to = move.to.trim()
    const returned = /return/i.test(to)
    update('evidence', ev.id, (x) => ({
      location: to,
      status: returned ? 'Returned' : x.status,
      custody: [...x.custody, { id: Date.now(), date: todayStr(), from: x.location, to, note: move.note.trim() }],
    }))
    log(ev.firId, 'Evidence', `${ev.code} moved from ${ev.location} to ${to}.`)
    setMoveId(null)
    setMsg(`Transfer of ${ev.code} recorded.`)
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Evidence Management</h1>
          <p className="text-sm text-slate-600">Register collected evidence and record every transfer in its chain of custody.</p>
        </div>
        {!showForm && (
          <button onClick={openForm} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
            <Plus size={18} /> Add evidence
          </button>
        )}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}
      {err && !showForm && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}

      {showForm && (
        <form onSubmit={submit} noValidate className="mb-5 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Register evidence <span className="font-normal text-slate-600">({codes.evidence()})</span></h2>
            <button type="button" aria-label="Close" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={18} /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>FIR
              <select className={input} value={form.firId} onChange={set('firId')}>
                {firs.map((f) => <option key={f.id} value={f.id}>{f.number} · {f.offence}</option>)}
              </select>
            </label>
            <label className={label}>Type
              <select className={input} value={form.type} onChange={set('type')}>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className={label}>Item
              <input className={input} value={form.item} onChange={set('item')} placeholder="e.g. Mobile phone, black" />
            </label>
            <label className={label}>Collected from
              <input className={input} value={form.from} onChange={set('from')} />
            </label>
            <label className={label}>Collected by
              <input className={input} value={form.collectedBy} onChange={set('collectedBy')} />
            </label>
            <label className={label}>Condition or seal note (optional)
              <input className={input} value={form.note} onChange={set('note')} placeholder="e.g. Sealed in a parcel" />
            </label>
          </div>
          {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
          <button className="min-h-[44px] rounded-lg bg-[#0B2239] px-6 text-sm font-semibold text-white">Register evidence</button>
        </form>
      )}

      <div className="mb-4 flex flex-col gap-3">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search evidence"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by code, item, location or FIR number"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <select aria-label="Status" className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select aria-label="Type" className={field} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All types</option>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Package size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No evidence matches</p>
          <p className="text-sm text-slate-600">Try different filters, or register new evidence.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((ev) => {
            const open = openId === ev.id
            return (
              <li key={ev.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{ev.code} · {ev.item}</div>
                    <div className="text-sm text-slate-600">{ev.type} · {firOf(ev.firId)?.number} · collected {ev.collectedOn} by {ev.collectedBy}</div>
                    <div className="text-sm text-slate-700"><span className="font-semibold">Now at:</span> {ev.location}</div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[ev.status]}`}>{ev.status}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={() => setOpenId(open ? null : ev.id)} aria-expanded={open} className="min-h-[40px] rounded-lg px-3 text-sm font-semibold text-teal-700 hover:bg-slate-50">
                    {open ? 'Hide' : 'Show'} chain of custody ({ev.custody.length})
                  </button>
                  {ev.status !== 'Returned' && (
                    <button onClick={() => startMove(ev)} className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                      Record transfer
                    </button>
                  )}
                </div>

                {open && (
                  <ol className="mt-3 space-y-2 border-s-2 border-slate-200 ps-4">
                    {ev.custody.map((c) => (
                      <li key={c.id} className="text-sm">
                        <div className="flex flex-wrap items-center gap-1.5 font-semibold">
                          {c.from} <ArrowRight size={14} className="text-slate-500 rtl:rotate-180" /> {c.to}
                        </div>
                        <div className="text-slate-600">{c.date}{c.note ? ` · ${c.note}` : ''}</div>
                      </li>
                    ))}
                  </ol>
                )}

                {moveId === ev.id && (
                  <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
                    <label className={label}>Move to
                      <input className={input} value={move.to} onChange={(e) => setMove({ ...move, to: e.target.value })} placeholder="e.g. Malkhana, Court, Returned to owner" />
                    </label>
                    <label className={label}>Note (optional)
                      <input className={input} value={move.note} onChange={(e) => setMove({ ...move, note: e.target.value })} placeholder="e.g. Handed over by Constable Ali" />
                    </label>
                    <div className="flex gap-2 sm:col-span-2">
                      <button onClick={() => doMove(ev)} className="min-h-[44px] rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white">Save transfer</button>
                      <button onClick={() => { setMoveId(null); setErr('') }} className="min-h-[44px] rounded-lg px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100">Cancel</button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-4 text-xs text-slate-600">To send evidence to a laboratory, use Forensic Requests. Every transfer is recorded.</p>
    </div>
  )
}