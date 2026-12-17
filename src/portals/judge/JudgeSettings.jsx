import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LanguageContext'

const KEY = 'ls_judge_profile'
const PHONE = /^[+\d][\d\s-]{6,}$/
const defaults = { court: '', designation: 'Sessions Judge', city: '', phone: '', hearingStart: '09:00', remindDays: '3' }
const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults
  } catch {
    return defaults
  }
}

function Section({ title, hint, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
      <h2 className="font-semibold">{title}</h2>
      <p className="mb-4 text-sm text-slate-600">{hint}</p>
      {children}
    </section>
  )
}

export default function JudgeSettings() {
  const { user, logout } = useAuth()
  const { lang, setLang } = useLang()
  const navigate = useNavigate()

  const [p, setP] = useState(load)
  const [pErr, setPErr] = useState('')
  const [pOk, setPOk] = useState(false)

  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [wErr, setWErr] = useState('')
  const [wMsg, setWMsg] = useState('')

  const initials = user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  const set = (k) => (e) => { setP({ ...p, [k]: e.target.value }); setPOk(false) }

  function saveProfile(e) {
    e.preventDefault()
    setPOk(false)
    if (p.court.trim().length < 3) return setPErr('Enter the name of your court.')
    if (p.phone && !PHONE.test(p.phone.trim())) return setPErr('Enter a valid phone number, for example 051-1234567.')
    setPErr('')
    try {
      localStorage.setItem(KEY, JSON.stringify(p))
    } catch {
      // storage unavailable, changes live in memory only
    }
    setPOk(true)
  }

  function changePassword(e) {
    e.preventDefault()
    setWMsg('')
    if (!cur) return setWErr('Enter your current password.')
    if (next.length < 8) return setWErr('The new password must be at least 8 characters.')
    if (next === cur) return setWErr('The new password must be different from the current one.')
    if (next !== again) return setWErr('The new passwords do not match.')
    setWErr('')
    setCur(''); setNext(''); setAgain('')
    setWMsg('Demo only: your password was not changed. Password changes will work once the backend is connected.')
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Profile &amp; Settings</h1>
        <p className="text-sm text-slate-600">Your court details, preferences and account security.</p>
      </div>

      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0B2239] text-lg font-semibold text-white">{initials}</div>
        <div className="min-w-0">
          <div className="text-lg font-semibold">{user.name}</div>
          <div className="truncate text-sm text-slate-600">
            {p.designation}{p.court ? ` · ${p.court}` : ''} · <span dir="ltr">{user.email}</span>
          </div>
        </div>
      </div>

      <form onSubmit={saveProfile} noValidate>
        <Section title="Court details" hint="Shown on orders and judgments you issue.">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Full name
              <input className={`${input} bg-slate-100`} value={user.name} readOnly />
            </label>
            <label className={label}>Email
              <input className={`${input} bg-slate-100`} value={user.email} readOnly dir="ltr" />
            </label>
            <label className={label}>Designation
              <select className={input} value={p.designation} onChange={set('designation')}>
                <option>Civil Judge</option>
                <option>Senior Civil Judge</option>
                <option>Additional Sessions Judge</option>
                <option>Sessions Judge</option>
                <option>Judicial Magistrate</option>
              </select>
            </label>
            <label className={label}>Court
              <input className={input} value={p.court} onChange={set('court')} placeholder="e.g. Court of Sessions, Rawalpindi" />
            </label>
            <label className={label}>City
              <input className={input} value={p.city} onChange={set('city')} placeholder="Rawalpindi" />
            </label>
            <label className={label}>Chamber phone
              <input className={input} value={p.phone} onChange={set('phone')} placeholder="051-1234567" inputMode="tel" dir="ltr" />
            </label>
          </div>

          <h3 className="mb-3 mt-6 text-sm font-semibold text-slate-800">Court preferences</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Court sits from
              <input type="time" className={input} value={p.hearingStart} onChange={set('hearingStart')} dir="ltr" />
            </label>
            <label className={label}>Remind me of hearings
              <select className={input} value={p.remindDays} onChange={set('remindDays')}>
                <option value="1">1 day before</option>
                <option value="3">3 days before</option>
                <option value="7">7 days before</option>
              </select>
            </label>
          </div>

          {pErr && <div role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{pErr}</div>}
          {pOk && <div role="status" className="mt-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-800">Saved.</div>}
          <button className="mt-4 min-h-[44px] rounded-lg bg-teal-700 px-6 text-sm font-semibold text-white">Save changes</button>
        </Section>
      </form>

      <Section title="Language" hint="Applies to the whole portal.">
        <div role="group" aria-label="Language" className="flex gap-2">
          {[['en', 'English'], ['ur', '\u0627\u0631\u062F\u0648']].map(([k, name]) => (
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
      </Section>

      <form onSubmit={changePassword} noValidate>
        <Section title="Change password" hint="At least 8 characters.">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className={label}>Current password
              <input type="password" className={input} value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" dir="ltr" />
            </label>
            <label className={label}>New password
              <input type="password" className={input} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" dir="ltr" />
            </label>
            <label className={label}>Repeat new password
              <input type="password" className={input} value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" dir="ltr" />
            </label>
          </div>
          {wErr && <div role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{wErr}</div>}
          {wMsg && <div role="status" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{wMsg}</div>}
          <button className="mt-4 min-h-[44px] rounded-lg border border-slate-300 px-6 text-sm font-semibold text-slate-800">Update password</button>
        </Section>
      </form>

      <button
        onClick={() => { logout(); navigate('/login') }}
        className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800"
      >
        <LogOut size={16} /> Sign out
      </button>
    </div>
  )
}