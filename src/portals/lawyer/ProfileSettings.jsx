import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import PasswordChange from '../../components/PasswordChange'
import { useLang } from '../../context/LanguageContext'

const KEY = 'ls_profile'
const defaults = { phone: '', licence: '', city: '', criminal: true, civil: true }

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults
  } catch {
    return defaults
  }
}

const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

function Section({ title, hint, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
      <h2 className="font-semibold">{title}</h2>
      {hint && <p className="mb-4 text-sm text-slate-600">{hint}</p>}
      {!hint && <div className="mb-4" />}
      {children}
    </section>
  )
}

export default function ProfileSettings() {
  const { user, logout } = useAuth()
  const { lang, setLang } = useLang()
  const navigate = useNavigate()

  const [p, setP] = useState(load)
  const [pErr, setPErr] = useState('')
  const [pOk, setPOk] = useState(false)


  const initials = user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  const set = (k) => (e) => { setP({ ...p, [k]: e.target.value }); setPOk(false) }
  const check = (k) => (e) => { setP({ ...p, [k]: e.target.checked }); setPOk(false) }

  function saveProfile(e) {
    e.preventDefault()
    setPOk(false)
    if (p.phone && !/^[+\d][\d\s-]{6,}$/.test(p.phone.trim())) {
      setPErr('Enter a valid phone number, for example 0300-1234567.')
      return
    }
    if (!p.criminal && !p.civil) {
      setPErr('Choose at least one practice area.')
      return
    }
    setPErr('')
    try {
      localStorage.setItem(KEY, JSON.stringify(p))
    } catch {
      // storage unavailable, changes live in memory only
    }
    setPOk(true)
  }



  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Profile &amp; Settings</h1>
        <p className="text-sm text-slate-600">Manage professional details and account security.</p>
      </div>

      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0B2239] text-lg font-semibold text-white">{initials}</div>
        <div className="min-w-0">
          <div className="text-lg font-semibold">{user.name}</div>
          <div className="truncate text-sm text-slate-600"><span className="capitalize">{user.role}</span> · {user.email}</div>
        </div>
      </div>

      <form onSubmit={saveProfile}>
        <Section title="Professional details" hint="Shown on your reports and documents.">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Full name
              <input className={`${input} bg-slate-100`} value={user.name} readOnly />
            </label>
            <label className={label}>Email
              <input className={`${input} bg-slate-100`} value={user.email} readOnly dir="ltr" />
            </label>
            <label className={label}>Phone
              <input className={input} value={p.phone} onChange={set('phone')} placeholder="0300-1234567" inputMode="tel" dir="ltr" />
            </label>
            <label className={label}>Bar council enrolment number
              <input className={input} value={p.licence} onChange={set('licence')} placeholder="Optional" />
            </label>
            <label className={label}>City
              <input className={input} value={p.city} onChange={set('city')} placeholder="Rawalpindi" />
            </label>
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold">Practice areas</legend>
              <div className="flex gap-5 pt-2 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" checked={p.criminal} onChange={check('criminal')} className="h-[18px] w-[18px]" /> Criminal</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={p.civil} onChange={check('civil')} className="h-[18px] w-[18px]" /> Civil</label>
              </div>
            </fieldset>
          </div>
          {pErr && <div role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{pErr}</div>}
          {pOk && <div role="status" className="mt-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-800">Profile saved.</div>}
          <button className="mt-4 min-h-[44px] rounded-lg bg-teal-700 px-6 text-sm font-semibold text-white">Save changes</button>
        </Section>
      </form>


      <PasswordChange />
    </div>
  )
}