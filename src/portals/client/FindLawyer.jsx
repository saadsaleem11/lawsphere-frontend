import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, Languages, Briefcase } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useHire } from '../../context/HireContext'
import { getDirectory } from '../../data/lawyers'

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'
const chip = {
  Pending: 'bg-amber-50 text-amber-800',
  Accepted: 'bg-teal-50 text-teal-800',
  Declined: 'bg-slate-100 text-slate-700',
}
const blank = { title: '', type: 'Criminal', description: '' }

export default function FindLawyer() {
  const { user } = useAuth()
  const { requests, createRequest, cancel } = useHire()
  const directory = useMemo(getDirectory, [])
  const [tab, setTab] = useState('find')
  const [q, setQ] = useState('')
  const [area, setArea] = useState('')
  const [city, setCity] = useState('')
  const [lang, setLang] = useState('')
  const [openId, setOpenId] = useState(null)
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')

  const mine = requests.filter((r) => r.client.email.toLowerCase() === user.email.toLowerCase())
  const pendingTo = mine.filter((r) => r.status === 'Pending').map((r) => r.lawyer.email)
  const areas = [...new Set(directory.flatMap((l) => l.areas))]
  const cities = [...new Set(directory.map((l) => l.city))]

  const shown = directory
    .filter((l) => !area || l.areas.includes(area))
    .filter((l) => !city || l.city === city)
    .filter((l) => !lang || l.langs.includes(lang))
    .filter((l) => {
      const text = q.trim().toLowerCase()
      return !text || `${l.name} ${l.areas.join(' ')} ${l.city} ${l.bio}`.toLowerCase().includes(text)
    })

  function open(l) {
    setOpenId(l.id)
    setForm(blank)
    setErrors({})
    setNotice('')
  }

  function submit(e, l) {
    e.preventDefault()
    const err = {}
    if (form.title.trim().length < 3) err.title = 'Give your case a short title.'
    if (form.description.trim().length < 20) err.description = 'Describe your case in at least 20 characters.'
    setErrors(err)
    if (Object.keys(err).length) return
    createRequest({
      client: { name: user.name, email: user.email },
      lawyer: { name: l.name, email: l.email },
      title: form.title.trim(),
      type: form.type,
      description: form.description.trim(),
    })
    setOpenId(null)
    setNotice(`Request sent to ${l.name}. You will see their answer under My requests.`)
  }

  const tabBtn = (key, label) => (
    <button
      type="button"
      aria-pressed={tab === key}
      onClick={() => setTab(key)}
      className={`min-h-[44px] rounded-lg border px-5 text-sm ${
        tab === key ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Find a Lawyer</h1>
      <p className="mb-4 text-sm text-slate-600">Browse lawyers and send a request to hire one. Profiles marked “Sample” are for demonstration.</p>

      <div className="mb-4 flex gap-2">
        {tabBtn('find', 'Find a lawyer')}
        {tabBtn('mine', `My requests (${mine.length})`)}
      </div>

      {notice && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{notice}</div>}

      {tab === 'find' && (
        <>
          <div className="mb-4 flex flex-col gap-3">
            <div className="relative">
              <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                aria-label="Search lawyers"
                className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
                placeholder="Search by name, practice area or city"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <select className={field} value={area} onChange={(e) => setArea(e.target.value)}>
                <option value="">All practice areas</option>
                {areas.map((a) => <option key={a}>{a}</option>)}
              </select>
              <select className={field} value={city} onChange={(e) => setCity(e.target.value)}>
                <option value="">All cities</option>
                {cities.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select className={field} value={lang} onChange={(e) => setLang(e.target.value)}>
                <option value="">Any language</option>
                <option value="EN">English</option>
                <option value="UR">Urdu</option>
              </select>
            </div>
          </div>

          {shown.length === 0 ? (
            <p className="rounded-xl bg-white p-6 text-slate-600">No lawyers match your filters.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {shown.map((l) => {
                const waiting = pendingTo.includes(l.email)
                return (
                  <div key={l.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-start gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B2239] text-sm font-semibold text-white">
                        {l.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold">
                          {l.name}
                          {l.sample && <span className="ms-2 rounded-full border border-slate-300 px-2 py-0.5 text-[11px] font-normal text-slate-600">Sample</span>}
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {l.areas.map((a) => <span key={a} className="rounded-full bg-teal-50 px-2 py-0.5 text-xs text-teal-800">{a}</span>)}
                        </div>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-slate-700">{l.bio}</p>
                    <ul className="mt-3 space-y-1 text-sm text-slate-600">
                      <li className="flex items-center gap-2"><MapPin size={15} /> {l.city}</li>
                      <li className="flex items-center gap-2"><Briefcase size={15} /> <span>{l.years ? `${l.years} years` : 'Experience not listed'}</span> · <span>Consultation</span> <span dir="ltr">{l.fee}</span></li>
                      <li className="flex items-center gap-2"><Languages size={15} /> {l.langs.map((x) => (x === 'UR' ? 'Urdu' : 'English')).join(', ')}</li>
                    </ul>

                    {openId === l.id ? (
                      <form onSubmit={(e) => submit(e, l)} noValidate className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                        <div>
                          <label htmlFor={`t${l.id}`} className="text-sm font-semibold">Case title</label>
                          <input id={`t${l.id}`} className="mt-1 h-10 w-full rounded-lg border border-slate-400 px-3 text-sm" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                          {errors.title && <p role="alert" className="mt-1 text-sm text-red-700">{errors.title}</p>}
                        </div>
                        <div>
                          <label htmlFor={`y${l.id}`} className="text-sm font-semibold">Case type</label>
                          <select id={`y${l.id}`} className={`${field} mt-1 w-full`} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                            <option>Criminal</option>
                            <option>Civil</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor={`d${l.id}`} className="text-sm font-semibold">Describe your case</label>
                          <textarea id={`d${l.id}`} maxLength={600} className="mt-1 min-h-[96px] w-full rounded-lg border border-slate-400 px-3 py-2 text-sm" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                          {errors.description && <p role="alert" className="mt-1 text-sm text-red-700">{errors.description}</p>}
                        </div>
                        <div className="flex gap-3">
                          <button className="min-h-[44px] rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white">Send request</button>
                          <button type="button" onClick={() => setOpenId(null)} className="min-h-[44px] rounded-lg border border-slate-300 px-5 text-sm">Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <button
                        onClick={() => open(l)}
                        disabled={waiting}
                        className="mt-4 min-h-[44px] rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white disabled:bg-slate-200 disabled:text-slate-700"
                      >
                        {waiting ? 'Request pending' : 'Hire this lawyer'}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {tab === 'mine' &&
        (mine.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="font-semibold">No requests yet</p>
            <p className="mb-4 text-sm text-slate-600">Pick a lawyer and send your first request.</p>
            <button onClick={() => setTab('find')} className="min-h-[44px] rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white">Find a lawyer</button>
          </div>
        ) : (
          <ul className="space-y-3">
            {mine.map((r) => (
              <li key={r.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{r.title}</div>
                    <div className="text-sm text-slate-600">To {r.lawyer.name} · {r.type} · {r.createdAt.slice(0, 10)}</div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${chip[r.status]}`}>{r.status}</span>
                </div>
                {r.status === 'Pending' && (
                  <div className="mt-3 flex items-center gap-4 text-sm">
                    <span className="text-slate-600">Waiting for the lawyer to respond.</span>
                    <button onClick={() => cancel(r.id)} className="min-h-[44px] font-semibold text-red-700">Cancel request</button>
                  </div>
                )}
                {r.status === 'Accepted' && (
                  <Link to="/client/cases" className="mt-3 inline-block text-sm font-semibold text-teal-700 hover:underline">View my case</Link>
                )}
                {r.status === 'Declined' && <p className="mt-3 text-sm text-slate-600">This lawyer could not take your case. You can request another lawyer.</p>}
              </li>
            ))}
          </ul>
        ))}
    </div>
  )
}