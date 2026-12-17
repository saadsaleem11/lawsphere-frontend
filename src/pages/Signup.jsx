import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Scale, Eye, EyeOff, ArrowRight, User, Mail, Phone, Lock,
  Briefcase, UserRound, Gavel, ShieldCheck, Microscope,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'
import LoginShowcase from '../components/auth/LoginShowcase'
import { emailTaken, registerUser } from '../data/accounts'

const roles = [
  { id: 'lawyer', icon: Briefcase },
  { id: 'client', icon: UserRound },
  { id: 'judge', icon: Gavel },
  { id: 'police', icon: ShieldCheck },
  { id: 'forensic', icon: Microscope },
]
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[+\d][\d\s-]{6,}$/

const box =
  'flex h-12 items-center gap-2.5 rounded-lg border bg-white px-3.5 text-slate-500 transition focus-within:border-[#C9A45C] focus-within:ring-4 focus-within:ring-[#C9A45C]/15 hover:border-[#C9A45C]'
const inner = 'h-full w-full bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400'

function Field({ id, label, error, hint, icon: Icon, children, delay }) {
  return (
    <div className="ls-up flex flex-col gap-1.5" style={{ animationDelay: delay }}>
      <label htmlFor={id} className="text-[13px] text-slate-700">{label}</label>
      <div className={`${box} ${error ? 'border-red-400' : 'border-[#DAD5C9]'}`}>
        {Icon && <Icon size={17} />}
        {children}
      </div>
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="text-xs text-red-700">{error}</p>}
    </div>
  )
}

export default function Signup() {
  const { t } = useLang()
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({ name: '', email: '', phone: '', role: 'lawyer', password: '', confirm: '', agree: false })
  const [errors, setErrors] = useState({})
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const aria = (k) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-err` : undefined })

  function validate() {
    const e = {}
    if (f.name.trim().length < 2) e.name = t('signup.errName', 'Enter your full name.')
    if (!EMAIL.test(f.email.trim())) e.email = t('signup.errEmail', 'Enter a valid email address.')
    else if (emailTaken(f.email)) e.email = t('signup.errTaken', 'An account with this email already exists.')
    if (f.phone && !PHONE.test(f.phone.trim())) e.phone = t('signup.errPhone', 'Enter a valid phone number, for example 0300-1234567.')
    if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) {
      e.password = t('signup.errPass', 'Use at least 8 characters, with a letter and a number.')
    }
    if (f.confirm !== f.password) e.confirm = t('signup.errMatch', 'The passwords do not match.')
    if (!f.agree) e.agree = t('signup.errAgree', 'Please agree to continue.')
    return e
  }

  function submit(ev) {
    ev.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length) return
    setLoading(true)
    setTimeout(() => {
      const user = registerUser(f)
      setUser(user, true)
      navigate(`/${user.role}`)
    }, 500)
  }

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
          <LanguageToggle />
        </div>

        <form onSubmit={submit} noValidate className="mx-auto my-auto flex w-full max-w-md flex-col gap-4 py-8">
          <div>
            <h1 className="ls-up font-serif text-[30px] text-[#0E1A2B]" style={{ animationDelay: '.25s' }}>
              {t('signup.title', 'Create your account')}
            </h1>
            <div className="ls-up mb-3 mt-2 h-0.5 w-10 bg-gradient-to-r from-[#E3C98F] to-[#A9853F]" style={{ animationDelay: '.3s' }} />
            <p className="ls-up text-sm text-slate-500" style={{ animationDelay: '.35s' }}>
              {t('signup.sub', 'Choose your role so you get the right workspace.')}
            </p>
          </div>

          {/* Role cards */}
          <div className="ls-up" style={{ animationDelay: '.4s' }}>
            <div className="mb-1.5 text-[13px] text-slate-700">{t('login.iam')}</div>
            <div role="group" aria-label={t('login.iam')} className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {roles.map(({ id, icon: Icon }) => {
                const active = f.role === id
                return (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={active}
                    onClick={() => setF({ ...f, role: id })}
                    className={`flex flex-col items-center gap-1 rounded-lg border px-1 py-2.5 text-xs transition ${
                      active
                        ? 'border-[#0E1A2B] bg-[#0E1A2B] text-white'
                        : 'border-[#E6E1D6] bg-white text-slate-600 hover:border-[#C9A45C] hover:text-[#0E1A2B]'
                    }`}
                  >
                    <Icon size={18} className={active ? 'text-[#E3C98F]' : ''} />
                    {t(`role.${id}`)}
                  </button>
                )
              })}
            </div>
          </div>

          <Field id="name" label={t('signup.name', 'Full name')} error={errors.name} icon={User} delay=".45s">
            <input id="name" className={inner} value={f.name} onChange={set('name')} autoComplete="name" {...aria('name')} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="email" label={t('signup.email', 'Email')} error={errors.email} icon={Mail} delay=".5s">
              <input id="email" dir="ltr" className={`${inner} text-start`} value={f.email} onChange={set('email')} placeholder="name@example.com" autoComplete="email" {...aria('email')} />
            </Field>
            <Field id="phone" label={t('signup.phone', 'Phone (optional)')} error={errors.phone} icon={Phone} delay=".55s">
              <input id="phone" dir="ltr" inputMode="tel" className={`${inner} text-start`} value={f.phone} onChange={set('phone')} placeholder="0300-1234567" autoComplete="tel" {...aria('phone')} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="password" label={t('signup.password', 'Password')} error={errors.password} icon={Lock} delay=".6s">
              <input id="password" dir="ltr" className={`${inner} text-start`} type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} autoComplete="new-password" {...aria('password')} />
              <button
                type="button"
                aria-label={show ? t('login.hide') : t('login.show')}
                onClick={() => setShow((v) => !v)}
                className="text-slate-500 hover:text-[#0E1A2B]"
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </Field>
            <Field id="confirm" label={t('signup.confirm', 'Confirm password')} error={errors.confirm} icon={Lock} delay=".65s">
              <input id="confirm" dir="ltr" className={`${inner} text-start`} type={show ? 'text' : 'password'} value={f.confirm} onChange={set('confirm')} autoComplete="new-password" {...aria('confirm')} />
            </Field>
          </div>
          {!errors.password && (
            <p className="-mt-2 text-xs text-slate-500">{t('signup.hint', 'At least 8 characters, with a letter and a number.')}</p>
          )}

          <div className="ls-up" style={{ animationDelay: '.7s' }}>
            <label className="flex items-start gap-2.5 text-[13px] text-slate-600">
              <input
                type="checkbox"
                checked={f.agree}
                onChange={(e) => setF({ ...f, agree: e.target.checked })}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#0E1A2B]"
                aria-invalid={!!errors.agree}
                aria-describedby={errors.agree ? 'agree-err' : undefined}
              />
              <span>{t('signup.agree', 'I understand that LawSphere supports legal research and does not predict case outcomes.')}</span>
            </label>
            {errors.agree && <p id="agree-err" role="alert" className="mt-1.5 text-xs text-red-700">{errors.agree}</p>}
          </div>

          <button
            disabled={loading}
            className="ls-up flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0E1A2B] text-[15px] tracking-wide text-white transition hover:-translate-y-px hover:bg-[#1B2D47] disabled:opacity-60"
            style={{ animationDelay: '.75s' }}
          >
            {loading ? t('signup.creating', 'Creating account…') : t('signup.submit', 'Create account')}
            {!loading && <ArrowRight size={17} className="text-[#E3C98F] rtl:rotate-180" />}
          </button>

          <p className="ls-up text-[13px] text-slate-500" style={{ animationDelay: '.85s' }}>
            {t('signup.have', 'Already have an account?')}{' '}
            <Link to="/login" className="text-[#9C7A33] hover:underline">{t('signup.signin', 'Sign in')}</Link>
          </p>
          <p className="ls-up text-xs text-slate-400" style={{ animationDelay: '.9s' }}>
            {t('signup.demoNote', 'Demo: accounts are saved in this browser only.')}
          </p>
        </form>
      </div>

      {/* Showcase side (large screens only) */}
      <div className="hidden lg:block lg:w-1/2">
        <div className="sticky top-0 h-screen">
          <LoginShowcase className="h-full" />
        </div>
      </div>
    </div>
  )
}