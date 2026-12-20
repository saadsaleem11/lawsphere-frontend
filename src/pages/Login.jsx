import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Scale, Mail, Lock, Eye, EyeOff, ArrowRight, ChevronDown } from 'lucide-react'
import { allUsers } from '../data/accounts'
import { isSuspended } from '../context/AdminDataContext'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'
import ThemeToggle from '../components/ThemeToggle'
import LoginShowcase from '../components/auth/LoginShowcase'

const demoAccounts = [
  { role: 'lawyer', email: 'lawyer@lawsphere.pk' },
  { role: 'client', email: 'client1@example.com' },
  { role: 'judge', email: 'judge@lawsphere.pk' },
  { role: 'police', email: 'police@lawsphere.pk' },
  { role: 'forensic', email: 'forensic@lawsphere.pk' },
  { role: 'admin', email: 'admin@lawsphere.pk' },
]

export default function Login() {
  const { t } = useLang()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)
  const { user, setUser } = useAuth()
  const navigate = useNavigate()

  function useDemo(acc) {
    setEmail(acc.email)
    // The demo picker fills the account's current password, so it still works after a password change.
    setPassword(allUsers().find((u) => u.email === acc.email)?.password || '1234')
    setError('')
    setDemoOpen(false)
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
      } else {
        setUser(found, remember)
        navigate(`/${found.role}`)
        return
      }
      setLoading(false)
    }, 500)
  }

  const field =
    'flex h-12 items-center gap-2.5 rounded-lg border border-[#DAD5C9] bg-white px-3.5 text-slate-500 transition focus-within:border-[#C9A45C] focus-within:ring-4 focus-within:ring-[#C9A45C]/15 hover:border-[#C9A45C]'

  // Someone already signed in goes to their portal instead of seeing the sign-in form again.
  if (user) return <Navigate to={`/${user.role}/dashboard`} replace />

  return (
    <div className="flex min-h-screen bg-[#FBF9F4]">
      {/* Form side */}
      <div className="relative flex flex-1 flex-col px-6 py-6 sm:px-10 lg:px-16">
        <div className="ls-up flex items-center justify-between" style={{ animationDelay: '.1s' }}>
          <div className="flex items-center gap-2.5 text-[#0E1A2B]">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-[#B8913F] text-[#B8913F]">
              <Scale size={18} />
            </span>
            <span className="font-serif text-xl">LawSphere</span>
          </div>
                   <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>

        <form onSubmit={submit} className="mx-auto my-auto w-full max-w-sm py-10">
          <h1 className="ls-up font-serif text-[30px] text-[#0E1A2B]" style={{ animationDelay: '.3s' }}>
            {t('login.welcome')}
          </h1>
          <div className="ls-up mb-3 mt-2 h-0.5 w-10 bg-gradient-to-r from-[#E3C98F] to-[#A9853F]" style={{ animationDelay: '.4s' }} />
          <p className="ls-up mb-7 text-sm text-slate-500" style={{ animationDelay: '.45s' }}>
            {t('login.tagline', 'Sign in to access your portal.')}
          </p>

          <div className="ls-up mb-4" style={{ animationDelay: '.55s' }}>
            <label htmlFor="email" className="mb-1.5 block text-[13px] text-slate-700">{t('login.email')}</label>
            <div className={field}>
              <Mail size={17} />
              <input
                id="email"
                dir="ltr"
                type="email"
                required
                placeholder="name@example.com"
                className="h-full w-full bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
              />
            </div>
          </div>

          <div className="ls-up mb-4" style={{ animationDelay: '.65s' }}>
            <div className="mb-1.5 flex items-center justify-between text-[13px]">
              <label htmlFor="password" className="text-slate-700">{t('login.password')}</label>
              <Link to="/forgot-password" className="text-[#9C7A33] hover:underline">{t('login.forgot')}</Link>
            </div>
            <div className={field}>
              <Lock size={17} />
              <input
                id="password"
                dir="ltr"
                required
                type={show ? 'text' : 'password'}
                className="h-full w-full bg-transparent text-[15px] text-slate-900 outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                aria-label={show ? t('login.hide') : t('login.show')}
                onClick={() => setShow((v) => !v)}
                className="text-slate-500 hover:text-[#0E1A2B]"
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <label className="ls-up mb-5 flex items-center gap-2 text-[13px] text-slate-600" style={{ animationDelay: '.72s' }}>
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 accent-[#0E1A2B]"
            />
            {t('login.remember')}
          </label>

          {error && (
            <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {t(error)}
            </div>
          )}

          <button
            disabled={loading}
            className="ls-up flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0E1A2B] text-[15px] tracking-wide text-white transition hover:-translate-y-px hover:bg-[#1B2D47] disabled:opacity-60"
            style={{ animationDelay: '.8s' }}
          >
            {loading ? t('login.signingin') : t('login.signin')}
            {!loading && <ArrowRight size={17} className="text-[#E3C98F] rtl:rotate-180" />}
          </button>

          <p className="ls-up mt-5 text-[13px] text-slate-500" style={{ animationDelay: '.9s' }}>
            {t('login.noAccount', 'New to LawSphere?')}{' '}
            <Link to="/signup" className="text-[#9C7A33] hover:underline">
              {t('login.create', 'Create an account')}
            </Link>
          </p>
        </form>

        {/* Demo accounts */}
        <div className="ls-up mx-auto w-full max-w-sm" style={{ animationDelay: '1s' }}>
          <button
            type="button"
            onClick={() => setDemoOpen((v) => !v)}
            aria-expanded={demoOpen}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600"
          >
            {t('login.demoAccounts', 'Demo accounts')}
            <ChevronDown size={14} className={`transition ${demoOpen ? 'rotate-180' : ''}`} />
          </button>
          {demoOpen && (
            <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => useDemo(acc)}
                  className="rounded-md border border-[#E6E1D6] bg-white px-2 py-1.5 text-xs text-slate-600 hover:border-[#C9A45C] hover:text-[#0E1A2B]"
                >
                  {t(`role.${acc.role}`)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Showcase side (large screens only) */}
      <div className="hidden lg:block lg:w-1/2">
        <LoginShowcase className="h-full min-h-screen" />
      </div>
    </div>
  )
}