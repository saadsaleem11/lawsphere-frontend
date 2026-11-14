import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Scale, Languages, Link2, ShieldCheck, Eye, EyeOff } from 'lucide-react'
import { users } from '../data/users'
import { useAuth } from '../context/AuthContext'

const roles = ['lawyer', 'judge', 'police', 'forensic']

const features = [
  { icon: Languages, title: 'Bilingual search', text: 'Ask in English, Urdu or both and get ranked results.' },
  { icon: Link2, title: 'Traceable sources', text: 'Every case shows its citation and source reference.' },
  { icon: ShieldCheck, title: 'Role-based portals', text: 'Separate, secure workspaces for each type of user.' },
]

export default function Login() {
  const [role, setRole] = useState('lawyer')
  const [email, setEmail] = useState('lawyer@lawsphere.pk')
  const [password, setPassword] = useState('1234')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setUser } = useAuth()
  const navigate = useNavigate()

  function pickRole(r) {
    setRole(r)
    setEmail(`${r}@lawsphere.pk`)
    setError('')
  }

  function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    setTimeout(() => {
      const found = users.find((u) => u.email === email.trim() && u.password === password)
      if (!found) {
        setError('Invalid email or password.')
      } else if (found.role !== role) {
        setError(`This account is not a ${role} account. Choose the right role above.`)
      } else {
        setUser(found)
        navigate(`/${found.role}`)
        return
      }
      setLoading(false)
    }, 500)
  }

  const input = 'h-12 w-full rounded-lg border border-slate-400 bg-white px-3.5 text-[15px]'

  return (
    <div className="flex min-h-screen flex-col bg-[#0B2239] lg:flex-row">
      {/* Brand panel */}
      <div className="relative overflow-hidden px-6 pb-14 pt-9 text-white lg:flex lg:w-[55%] lg:flex-col lg:justify-between lg:p-16">
        <Scale className="pointer-events-none absolute -bottom-24 -right-24 text-white/5" size={420} strokeWidth={0.6} />
        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700">
            <Scale size={22} />
          </div>
          <span className="text-xl font-bold">LawSphere</span>
        </div>

        <div className="relative mt-8 lg:mt-0">
          <div className="mb-4 hidden text-xs font-semibold uppercase tracking-widest text-teal-300 lg:block">Legal research platform</div>
          <h1 className="text-[28px] font-bold leading-tight lg:text-[42px] lg:leading-[1.15]">Legal research, grounded in sources.</h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300 lg:mt-4 lg:text-base">
            Find relevant Pakistani judgments in English and Urdu, with every result traced back to its source.
          </p>
          <div className="mt-9 hidden flex-col gap-5 lg:flex">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-teal-300">
                  <Icon size={22} />
                </div>
                <div>
                  <div className="font-semibold">{title}</div>
                  <div className="text-sm text-slate-300">{text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative hidden text-sm text-slate-300 lg:block">Built for lawyers, judges, police and forensic teams</div>
      </div>

      {/* Form panel */}
      <div className="-mt-6 flex-1 rounded-t-3xl bg-white px-6 pb-8 pt-7 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:bg-slate-50 lg:p-8">
        <form onSubmit={submit} className="mx-auto flex w-full max-w-md flex-col gap-5 lg:rounded-2xl lg:border lg:border-slate-200 lg:bg-white lg:p-9 lg:shadow-sm">
          <div>
            <h2 className="text-2xl font-bold">Welcome back</h2>
            <p className="mt-1 text-sm text-slate-600">Sign in to continue to your portal.</p>
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold">I am a</div>
            <div role="group" aria-label="Sign in as" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {roles.map((r) => (
                <button
                  type="button"
                  key={r}
                  aria-pressed={role === r}
                  onClick={() => pickRole(r)}
                  className={`min-h-[44px] rounded-lg border text-sm capitalize ${
                    role === r ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Email
            <input className={input} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Password
            <span className="relative block">
              <input
                className={`${input} pr-12`}
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                aria-label={show ? 'Hide password' : 'Show password'}
                onClick={() => setShow((v) => !v)}
                className="absolute right-1 top-0.5 flex h-11 w-11 items-center justify-center text-slate-600"
              >
                {show ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </span>
          </label>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-[18px] w-[18px]" />
              Remember me
            </label>
            <a href="#" className="font-semibold text-teal-700">Forgot password?</a>
          </div>

          {error && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</div>}

          <button disabled={loading} className="h-[50px] rounded-lg bg-teal-700 text-base font-semibold text-white disabled:opacity-60">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="text-center text-[13px] text-slate-600">Demo: lawyer@lawsphere.pk / 1234</p>
          <p className="text-center text-xs leading-relaxed text-slate-600">
            LawSphere supports legal research. It does not predict case outcomes.
          </p>
        </form>
      </div>
    </div>
  )
}