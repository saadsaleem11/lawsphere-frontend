import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Save, LogOut, RotateCcw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useAdminData } from '../../context/AdminDataContext'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

function Section({ title, hint, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
      <h2 className="font-semibold">{title}</h2>
      <p className="mb-4 text-sm text-slate-600">{hint}</p>
      {children}
    </section>
  )
}

export default function SystemSettings() {
  const { logout } = useAuth()
  const { settings, setObject } = useAdminData()
  const navigate = useNavigate()
  const [s, setS] = useState({ ...settings, sessionMinutes: String(settings.sessionMinutes), minPassword: String(settings.minPassword) })
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const set = (k) => (e) => { setS({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }); setMsg('') }

  function save(e) {
    e.preventDefault()
    const minutes = Number(s.sessionMinutes)
    const minPw = Number(s.minPassword)
    if (s.siteName.trim().length < 2) return setErr('Enter the site name.')
    if (!EMAIL.test(s.supportEmail.trim())) return setErr('Enter a valid support email.')
    if (!minutes || minutes < 5 || minutes > 480) return setErr('The session timeout must be between 5 and 480 minutes.')
    if (!minPw || minPw < 6 || minPw > 64) return setErr('The minimum password length must be between 6 and 64.')
    if (s.maintenance && !settings.maintenance && !window.confirm('Maintenance mode tells every user the site is unavailable. Turn it on?')) return
    setErr('')
    const changed = {}
    const next = { ...s, siteName: s.siteName.trim(), supportEmail: s.supportEmail.trim(), sessionMinutes: minutes, minPassword: minPw }
    Object.keys(next).forEach((k) => { if (next[k] !== settings[k]) changed[k] = next[k] })
    if (Object.keys(changed).length === 0) return setMsg('Nothing changed.')
    setObject('settings', changed, 'Changed system settings')
    setMsg('Settings saved. Recorded in the audit log.')
  }

  // Clears every LawSphere record in this browser, so a demo can start fresh.
  function resetDemo() {
    if (!window.confirm('Delete all demo data in this browser and start again? You will be signed out.')) return
    try {
      Object.keys(localStorage).filter((k) => k.startsWith('ls_')).forEach((k) => localStorage.removeItem(k))
      sessionStorage.clear()
    } catch {
      // storage unavailable, nothing to clear
    }
    logout()
    navigate('/login')
    window.location.reload()
  }

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">System Settings</h1>
        <p className="text-sm text-slate-600">Platform preferences and security rules.</p>
      </div>

      <form onSubmit={save} noValidate className="space-y-5">
        <Section title="General" hint="Shown across the site and in emails.">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Site name
              <input className={input} value={s.siteName} onChange={set('siteName')} />
            </label>
            <label className={label}>Support email
              <input className={input} value={s.supportEmail} onChange={set('supportEmail')} dir="ltr" inputMode="email" />
            </label>
            <label className={label}>Default language
              <select className={input} value={s.defaultLanguage} onChange={set('defaultLanguage')}>
                <option value="en">English</option>
                <option value="ur">Urdu</option>
              </select>
            </label>
          </div>
        </Section>

        <Section title="Security" hint="Applies to every account.">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Sign out after inactivity (minutes)
              <input className={input} value={s.sessionMinutes} onChange={set('sessionMinutes')} inputMode="numeric" dir="ltr" />
            </label>
            <label className={label}>Minimum password length
              <input className={input} value={s.minPassword} onChange={set('minPassword')} inputMode="numeric" dir="ltr" />
            </label>
            <label className={label}>Two-step verification
              <select className={input} value={s.twoFactor} onChange={set('twoFactor')}>
                <option>Off</option>
                <option>Officials only</option>
                <option>Everyone</option>
              </select>
            </label>
          </div>
        </Section>

        <Section title="Access" hint="Control who can use the site.">
          <div className="space-y-3">
            <label className="flex min-h-[40px] cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" className="h-4 w-4" checked={s.registrationOpen} onChange={set('registrationOpen')} />
              Allow new sign-ups
            </label>
            <label className="flex min-h-[40px] cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" className="h-4 w-4" checked={s.maintenance} onChange={set('maintenance')} />
              Maintenance mode
            </label>
          </div>
        </Section>

        {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
        {msg && <div role="status" className="rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}
        <button className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-6 text-sm font-semibold text-white">
          <Save size={16} /> Save settings
        </button>
      </form>

      <Section title="Demo data" hint="Start the whole demo again from the sample records, for example before your viva.">
        <button onClick={resetDemo} className="flex min-h-[44px] items-center gap-2 rounded-lg border border-red-200 px-4 text-sm font-semibold text-red-700 hover:bg-red-50">
          <RotateCcw size={16} /> Reset all demo data
        </button>
      </Section>

      <button
        onClick={() => { logout(); navigate('/login') }}
        className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800"
      >
        <LogOut size={16} /> Sign out
      </button>
      <p className="text-xs text-slate-600">Demo: these settings are saved and audited here. The backend will enforce them.</p>
    </div>
  )
}