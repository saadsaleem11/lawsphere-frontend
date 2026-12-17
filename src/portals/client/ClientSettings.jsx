import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LanguageContext'

const KEY = 'ls_client_profile'
const PHONE = /^[+\d][\d\s-]{6,}$/
const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : { phone: '', city: '' }
  } catch {
    return { phone: '', city: '' }
  }
}

export default function ClientSettings() {
  const { user, logout } = useAuth()
  const { lang, setLang } = useLang()
  const navigate = useNavigate()
  const [p, setP] = useState(load)
  const [err, setErr] = useState('')
  const [ok, setOk] = useState(false)

  const initials = user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

  function save(e) {
    e.preventDefault()
    setOk(false)
    if (p.phone && !PHONE.test(p.phone.trim())) {
      setErr('Enter a valid phone number, for example 0300-1234567.')
      return
    }
    setErr('')
    try {
      localStorage.setItem(KEY, JSON.stringify(p))
    } catch {
      // storage unavailable, changes live in memory only
    }
    setOk(true)
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Profile &amp; Settings</h1>
        <p className="text-sm text-slate-600">Your contact details and preferences.</p>
      </div>

      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0B2239] text-lg font-semibold text-white">{initials}</div>
        <div className="min-w-0">
          <div className="text-lg font-semibold">{user.name}</div>
          <div className="truncate text-sm text-slate-600" dir="ltr">{user.email}</div>
        </div>
      </div>

      <form onSubmit={save} className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
        <h2 className="mb-4 font-semibold">Contact details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">Phone
            <input className={input} dir="ltr" inputMode="tel" value={p.phone} onChange={(e) => { setP({ ...p, phone: e.target.value }); setOk(false) }} placeholder="0300-1234567" />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">City
            <input className={input} value={p.city} onChange={(e) => { setP({ ...p, city: e.target.value }); setOk(false) }} placeholder="Rawalpindi" />
          </label>
        </div>
        {err && <div role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
        {ok && <div role="status" className="mt-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-800">Saved.</div>}
        <button className="mt-4 min-h-[44px] rounded-lg bg-teal-700 px-6 text-sm font-semibold text-white">Save changes</button>
      </form>

      <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
        <h2 className="mb-4 font-semibold">Language</h2>
        <div role="group" aria-label="Language" className="flex gap-2">
          {[['en', 'English'], ['ur', 'اردو']].map(([k, name]) => (
            <button
              key={k}
              type="button"
              aria-pressed={lang === k}
              onClick={() => setLang(k)}
              className={`min-h-[44px] rounded-lg border px-5 text-sm ${
                lang === k ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </section>

      <button
        onClick={() => { logout(); navigate('/login') }}
        className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800"
      >
        <LogOut size={16} /> Sign out
      </button>
    </div>
  )
}