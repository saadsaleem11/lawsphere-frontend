import { useState } from 'react'
import { Users, Plus, Search, X, User } from 'lucide-react'
import { usePoliceData } from '../../context/PoliceDataContext'

const ROLES = ['Complainant', 'Witness', 'Suspect', 'Accused']
const CUSTODY = ['At large', 'Arrested', 'On bail', 'Released']
const PHONE = /^[+\d][\d\s-]{6,}$/

const roleStyle = {
  Complainant: 'bg-teal-50 text-teal-800',
  Witness: 'bg-slate-100 text-slate-700',
  Suspect: 'bg-amber-50 text-amber-800',
  Accused: 'bg-red-50 text-red-800',
}

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'
const input = 'w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'
const needsCustody = (role) => role === 'Suspect' || role === 'Accused'

export default function PersonsInvolved() {
  const { persons, firs, add, update, remove, log, firOf } = usePoliceData()
  const [q, setQ] = useState('')
  const [role, setRole] = useState('')
  const [firId, setFirId] = useState('')
  const [editId, setEditId] = useState(null)
  const [draft, setDraft] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({})
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const text = q.trim().toLowerCase()
  const shown = persons
    .filter((p) => !role || p.role === role)
    .filter((p) => !firId || p.firId === Number(firId))
    .filter((p) => !text || `${p.name} ${p.phone} ${firOf(p.firId)?.number || ''}`.toLowerCase().includes(text))

  const counts = ROLES.map((r) => ({ role: r, n: persons.filter((p) => p.role === r).length }))

  function openForm() {
    setMsg('')
    setErr('')
    setForm({ firId: firs[0] ? String(firs[0].id) : '', name: '', role: 'Witness', phone: '', status: 'At large', statement: '' })
    setShowForm(true)
  }

  function submit(e) {
    e.preventDefault()
    setMsg('')
    const fir = firOf(Number(form.firId))
    if (!fir) return setErr('Choose the FIR this person is linked to.')
    if (form.name.trim().length < 3) return setErr('Enter the person’s full name.')
    if (form.phone && !PHONE.test(form.phone.trim())) return setErr('Enter a valid phone number, for example 0300-1234567.')
    setErr('')
    const status = needsCustody(form.role) ? form.status : ''
    add('persons', { firId: fir.id, name: form.name.trim(), role: form.role, phone: form.phone.trim(), status, statement: form.statement.trim() })
    log(fir.id, form.role === 'Witness' ? 'Statement' : 'Person', `${form.role} added: ${form.name.trim()}.`)
    if (status === 'Arrested') log(fir.id, 'Arrest', `${form.name.trim()} arrested.`)
    setShowForm(false)
    setMsg(`${form.name.trim()} added to ${fir.number}.`)
  }

  function setCustody(p, value) {
    update('persons', p.id, { status: value })
    log(p.firId, value === 'Arrested' ? 'Arrest' : 'Person', `${p.name}: ${value}.`)
    setMsg(`${p.name} is now “${value}”.`)
  }

  function saveStatement(p) {
    update('persons', p.id, { statement: draft.trim() })
    if (draft.trim() && draft.trim() !== p.statement) log(p.firId, 'Statement', `Statement of ${p.name} recorded.`)
    setEditId(null)
    setMsg(`Statement of ${p.name} saved.`)
  }

  function del(p) {
    if (!window.confirm(`Remove ${p.name} from ${firOf(p.firId)?.number}?`)) return
    remove('persons', p.id)
    setMsg(`${p.name} removed.`)
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Persons Involved</h1>
          <p className="text-sm text-slate-600">Complainants, witnesses, suspects and accused linked to your FIRs.</p>
        </div>
        {!showForm && (
          <button onClick={openForm} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
            <Plus size={18} /> Add person
          </button>
        )}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {counts.map((c) => (
          <button
            key={c.role}
            onClick={() => setRole(role === c.role ? '' : c.role)}
            aria-pressed={role === c.role}
            className={`rounded-xl border p-4 text-start ${role === c.role ? 'border-teal-600 bg-teal-50' : 'border-slate-200 bg-white'}`}
          >
            <div className="text-2xl font-bold text-teal-700">{c.n}</div>
                       <div className="text-sm text-slate-600">{c.role === 'Accused' ? 'Accused' : c.role === 'Witness' ? 'Witnesses' : `${c.role}s`}</div>
          </button>
        ))}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {showForm && (
        <form onSubmit={submit} noValidate className="mb-5 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Add a person</h2>
            <button type="button" aria-label="Close" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={18} /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>FIR
              <select className={`${input} h-11`} value={form.firId} onChange={set('firId')}>
                {firs.map((f) => <option key={f.id} value={f.id}>{f.number} · {f.offence}</option>)}
              </select>
            </label>
            <label className={label}>Role
              <select className={`${input} h-11`} value={form.role} onChange={set('role')}>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
            <label className={label}>Full name
              <input className={`${input} h-11`} value={form.name} onChange={set('name')} />
            </label>
            <label className={label}>Phone (optional)
              <input className={`${input} h-11`} value={form.phone} onChange={set('phone')} inputMode="tel" dir="ltr" placeholder="0300-1234567" />
            </label>
            {needsCustody(form.role) && (
              <label className={label}>Custody status
                <select className={`${input} h-11`} value={form.status} onChange={set('status')}>
                  {CUSTODY.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
            )}
          </div>
          <label className={label}>Statement (optional)
            <textarea className={`${input} min-h-[90px] py-2.5`} value={form.statement} onChange={set('statement')} />
          </label>
          {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
          <button className="min-h-[44px] rounded-lg bg-[#0B2239] px-6 text-sm font-semibold text-white">Add person</button>
        </form>
      )}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search persons"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by name, phone or FIR number"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select aria-label="FIR" className={`${field} h-11`} value={firId} onChange={(e) => setFirId(e.target.value)}>
          <option value="">All FIRs</option>
          {firs.map((f) => <option key={f.id} value={f.id}>{f.number}</option>)}
        </select>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Users size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No persons match</p>
          <p className="text-sm text-slate-600">Try different filters, or add a person.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((p) => (
            <li key={p.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600"><User size={20} /></span>
                  <div className="min-w-0">
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-sm text-slate-600">
                      {firOf(p.firId)?.number}{p.phone && <> · <span dir="ltr">{p.phone}</span></>}
                    </div>
                  </div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs ${roleStyle[p.role]}`}>{p.role}</span>
              </div>

              {needsCustody(p.role) && (
                <label className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold">Custody
                  <select className={field} value={p.status || 'At large'} onChange={(e) => setCustody(p, e.target.value)}>
                    {CUSTODY.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
              )}

              {editId === p.id ? (
                <div className="mt-3">
                  <label htmlFor={`st-${p.id}`} className="text-sm font-semibold">Statement</label>
                  <textarea id={`st-${p.id}`} className={`${input} mt-1 min-h-[90px] py-2.5`} value={draft} onChange={(e) => setDraft(e.target.value)} />
                  <div className="mt-2 flex gap-2">
                    <button onClick={() => saveStatement(p)} className="min-h-[40px] rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">Save</button>
                    <button onClick={() => setEditId(null)} className="min-h-[40px] rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="mt-3 text-sm text-slate-800">
                    <span className="font-semibold">Statement: </span>{p.statement || <span className="text-slate-500">Not recorded yet.</span>}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => { setEditId(p.id); setDraft(p.statement || ''); setMsg('') }} className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                      {p.statement ? 'Edit statement' : 'Record statement'}
                    </button>
                    <button onClick={() => del(p)} className="min-h-[40px] rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50">Remove</button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs text-slate-600">Sample records. Personal details are visible only to authorized officers.</p>
    </div>
  )
}