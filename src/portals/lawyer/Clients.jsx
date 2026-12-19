import { useState } from 'react'
import { Link } from 'react-router-dom'
import { UserPlus, Briefcase, Phone, Mail, Users } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import { useLawyerData } from '../../context/LawyerDataContext'
import { StageBadge } from '../../components/CaseTracker'
import Modal from '../../components/Modal'

const field = 'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm'

// Everyone the lawyer represents: clients from accepted requests and clients added by hand.
export default function Clients() {
  const cf = useCaseFile()
  const { clients: saved, addClient } = useLawyerData()
  const [adding, setAdding] = useState(false)
  const [f, setF] = useState({ name: '', phone: '', email: '' })
  const [err, setErr] = useState('')

  const cases = cf.lawyerCases()
  const map = new Map()
  saved.filter((c) => c.manual).forEach((c) => map.set(c.name.toLowerCase(), { name: c.name, phone: c.phone, email: c.email, cases: [] }))
  cases.forEach((k) => {
    if (!k.client?.name) return
    const key = k.client.name.toLowerCase()
    if (!map.has(key)) map.set(key, { name: k.client.name, phone: '', email: k.client.email, cases: [] })
    const entry = map.get(key)
    entry.email = entry.email || k.client.email
    entry.cases.push(k)
  })
  const list = [...map.values()].sort((a, b) => a.name.localeCompare(b.name))

  function save(e) {
    e.preventDefault()
    if (f.name.trim().length < 3) return setErr('Enter the client’s full name.')
    if (f.phone.trim() && !/^0\d{2,3}[-\s]?\d{7}$/.test(f.phone.trim())) return setErr('Enter the phone like 0300 1234567.')
    if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) return setErr('Enter a valid email, or leave it empty.')
    addClient({ name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), manual: true })
    setAdding(false); setF({ name: '', phone: '', email: '' }); setErr('')
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Clients</h1>
          <p className="mt-1 text-sm text-slate-600">{list.length} client{list.length === 1 ? '' : 's'}, each with their cases.</p>
        </div>
        <button onClick={() => setAdding(true)} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"><UserPlus size={16} />Add client</button>
      </div>

      {list.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Users size={30} className="mx-auto mb-2 text-slate-400" />
          <p className="font-semibold">No clients yet</p>
          <p className="text-sm text-slate-600">Accept a client request or add a client yourself.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => (
            <section key={c.name} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0E1A2B] text-sm font-semibold text-[#E3C98F]">{c.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                <div className="min-w-0">
                  <div className="truncate font-semibold">{c.name}</div>
                  <div className="text-xs text-slate-600">{c.cases.length} case{c.cases.length === 1 ? '' : 's'}</div>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-sm text-slate-700">
                {c.phone && <div className="flex items-center gap-2"><Phone size={14} className="text-slate-400" />{c.phone}</div>}
                {c.email && <div className="flex items-center gap-2 break-all" dir="ltr"><Mail size={14} className="shrink-0 text-slate-400" />{c.email}</div>}
              </div>
              {c.cases.length > 0 && (
                <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
                  {c.cases.map((k) => (
                    <li key={k.id}>
                      <Link to={`/lawyer/cases/${k.id}`} className="flex items-center gap-2 text-sm hover:underline">
                        <Briefcase size={14} className="shrink-0 text-[#B8913F]" />
                        <span className="min-w-0 flex-1 truncate">{k.title}</span>
                        <StageBadge stage={k.stage} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}

      {adding && (
        <Modal title="Add client" onClose={() => setAdding(false)}>
          <form onSubmit={save} className="space-y-3" noValidate>
            <label className="block text-sm">Full name<input className={`${field} mt-1`} value={f.name} onChange={(e) => { setF({ ...f, name: e.target.value }); setErr('') }} autoFocus /></label>
            <label className="block text-sm">Phone<input className={`${field} mt-1`} value={f.phone} onChange={(e) => { setF({ ...f, phone: e.target.value }); setErr('') }} placeholder="0300 1234567" inputMode="tel" /></label>
            <label className="block text-sm">Email (optional)<input className={`${field} mt-1`} value={f.email} onChange={(e) => { setF({ ...f, email: e.target.value }); setErr('') }} type="email" dir="ltr" /></label>
            {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setAdding(false)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Cancel</button>
              <button className="min-h-[44px] rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">Save client</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
