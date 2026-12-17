import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Scale, Languages, Link2, ShieldCheck, Eye, EyeOff } from 'lucide-react'
import { allUsers } from '../data/accounts'
import { isSuspended } from '../context/AdminDataContext'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'

const roles = ['lawyer', 'client', 'judge', 'police', 'forensic', 'admin']
const demoEmail = {
  lawyer: 'lawyer@lawsphere.pk',
  client: 'client1@example.com',
  judge: 'judge@lawsphere.pk',
  police: 'police@lawsphere.pk',
  forensic: 'forensic@lawsphere.pk',
    admin: 'admin@lawsphere.pk',
}

const features = [
  { icon: Languages, title: 'login.f1t', text: 'login.f1d' },
  { icon: Link2, title: 'login.f2t', text: 'login.f2d' },
  { icon: ShieldCheck, title: 'login.f3t', text: 'login.f3d' },
]

export default function Login() {
  const { t } = useLang()
  const [role, setRole] = useState('lawyer')
  const [email, setEmail] = useState(demoEmail.lawyer)
  const [password, setPassword] = useState('1234')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setUser } = useAuth()
  const navigate = useNavigate()

  function pickRole(r) {
    setRole(r)
    setEmail(demoEmail[r])
    setError('')
  }

  function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    setTimeout(() => {
      const found = allUsers().find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
      )
      if (!found) {
        setError('login.errInvalid')
              } else if (isSuspended(found.email)) {
        setError('login.errSuspended')
      } else if (found.role !== role) {
        setError('login.errRole')
      } else {
        setUser(found, remember)
        navigate(`/${found.role}`)
        return
      }
      setLoading(false)
    }, 500)
  }

  const input = 'h-12 w-full rounded-lg border border-slate-400 bg-white px-3.5 text-[15px]'

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0B2239] lg:flex-row">
      <div className="absolute end-4 top-4 z-10">
        <LanguageToggle />
      </div>

      {/* Brand panel */}
      <div className="relative overflow-hidden px-6 pb-14 pt-9 text-white lg:flex lg:w-[55%] lg:flex-col lg:justify-between lg:p-16">
        <Scale className="pointer-events-none absolute -bottom-24 -end-24 text-white/5" size={420} strokeWidth={0.6} />
        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700">
            <Scale size={22} />
          </div>
          <span className="text-xl font-bold">LawSphere</span>
        </div>

        <div className="relative mt-8 lg:mt-0">
          <div className="mb-4 hidden text-xs font-semibold uppercase tracking-widest text-teal-300 lg:block">{t('login.eyebrow')}</div>
          <h1 className="text-[28px] font-bold leading-tight lg:text-[42px] lg:leading-[1.2]">{t('login.headline')}</h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300 lg:mt-4 lg:text-base">{t('login.sub')}</p>
          <div className="mt-9 hidden flex-col gap-5 lg:flex">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-teal-300">
                  <Icon size={22} />
                </div>
                <div>
                  <div className="font-semibold">{t(title)}</div>
                  <div className="text-sm text-slate-300">{t(text)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative hidden text-sm text-slate-300 lg:block">{t('login.footer')}</div>
      </div>

      {/* Form panel */}
      <div className="-mt-6 flex-1 rounded-t-3xl bg-white px-6 pb-8 pt-7 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:bg-slate-50 lg:p-8">
        <form onSubmit={submit} className="mx-auto flex w-full max-w-md flex-col gap-5 lg:rounded-2xl lg:border lg:border-slate-200 lg:bg-white lg:p-9 lg:shadow-sm">
          <div>
            <h2 className="text-2xl font-bold">{t('login.welcome')}</h2>
            <p className="mt-1 text-sm text-slate-600">{t('login.subtitle')}</p>
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold">{t('login.iam')}</div>
            <div role="group" aria-label={t('login.iam')} className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {roles.map((r) => (
                <button
                  type="button"
                  key={r}
                  aria-pressed={role === r}
                  onClick={() => pickRole(r)}
                  className={`min-h-[44px] rounded-lg border text-[13px] ${
                    role === r ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {t(`role.${r}`)}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            {t('login.email')}
            <input dir="ltr" className={`${input} text-start`} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            {t('login.password')}
            <span className="relative block">
              <input
                dir="ltr"
                className={`${input} pe-12`}
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                aria-label={show ? t('login.hide') : t('login.show')}
                onClick={() => setShow((v) => !v)}
                className="absolute end-1 top-0.5 flex h-11 w-11 items-center justify-center text-slate-600"
              >
                {show ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </span>
          </label>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-[18px] w-[18px]" />
              {t('login.remember')}
            </label>
            <a href="#" className="font-semibold text-teal-700">{t('login.forgot')}</a>
          </div>

          {error && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{t(error)}</div>}

          <button disabled={loading} className="h-[50px] rounded-lg bg-teal-700 text-base font-semibold text-white disabled:opacity-60">
            {loading ? t('login.signingin') : t('login.signin')}
          </button>

          <p className="text-center text-sm text-slate-700">
            {t('login.noAccount', 'New to LawSphere?')}{' '}
            <Link to="/signup" className="font-semibold text-teal-700 hover:underline">{t('login.create', 'Create an account')}</Link>
          </p>
          <p className="text-center text-[13px] text-slate-600">{t('login.demo')}</p>
          <p className="text-center text-xs leading-relaxed text-slate-600">{t('login.disclaimer')}</p>
        </form>
      </div>
    </div>
  )
}