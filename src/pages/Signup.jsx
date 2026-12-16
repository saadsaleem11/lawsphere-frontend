import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Scale, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'
import { emailTaken, registerUser } from '../data/accounts'

const roles = ['lawyer', 'client', 'judge', 'police', 'forensic']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^[+\d][\d\s-]{6,}$/
const input = 'h-12 w-full rounded-lg border border-slate-400 bg-white px-3.5 text-[15px]'

function Field({ id, label, error, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-slate-600">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="text-sm text-red-700">{error}</p>}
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
    <div className="relative flex min-h-screen flex-col bg-[#0B2239] lg:flex-row">
      <div className="absolute end-4 top-4 z-10">
        <LanguageToggle />
      </div>

      <div className="relative overflow-hidden px-6 pb-14 pt-9 text-white lg:flex lg:w-[42%] lg:flex-col lg:justify-between lg:p-16">
        <Scale className="pointer-events-none absolute -bottom-24 -end-24 text-white/5" size={420} strokeWidth={0.6} />
        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700">
            <Scale size={22} />
          </div>
          <span className="text-xl font-bold">LawSphere</span>
        </div>
        <div className="relative mt-8 lg:mt-0">
          <h1 className="text-[28px] font-bold leading-tight lg:text-[38px] lg:leading-[1.2]">{t('signup.title', 'Create your account')}</h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-300 lg:text-base">
            {t('signup.sub', 'Choose your role so you get the right workspace.')}
          </p>
        </div>
        <div className="relative hidden text-sm text-slate-300 lg:block">{t('login.footer')}</div>
      </div>

      <div className="-mt-6 flex-1 rounded-t-3xl bg-white px-6 pb-10 pt-7 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:bg-slate-50 lg:p-8">
        <form onSubmit={submit} noValidate className="mx-auto flex w-full max-w-md flex-col gap-4 lg:rounded-2xl lg:border lg:border-slate-200 lg:bg-white lg:p-9 lg:shadow-sm">
          <div>
            <div className="mb-2 text-sm font-semibold">{t('login.iam')}</div>
            <div role="group" aria-label={t('login.iam')} className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {roles.map((r) => (
                <button
                  type="button"
                  key={r}
                  aria-pressed={f.role === r}
                  onClick={() => setF({ ...f, role: r })}
                  className={`min-h-[44px] rounded-lg border text-[13px] ${
                    f.role === r ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {t(`role.${r}`)}
                </button>
              ))}
            </div>
          </div>

          <Field id="name" label={t('signup.name', 'Full name')} error={errors.name}>
            <input id="name" className={input} value={f.name} onChange={set('name')} autoComplete="name" {...aria('name')} />
          </Field>

          <Field id="email" label={t('signup.email', 'Email')} error={errors.email}>
            <input id="email" dir="ltr" className={`${input} text-start`} value={f.email} onChange={set('email')} autoComplete="email" {...aria('email')} />
          </Field>

          <Field id="phone" label={t('signup.phone', 'Phone (optional)')} error={errors.phone}>
            <input id="phone" dir="ltr" inputMode="tel" className={`${input} text-start`} value={f.phone} onChange={set('phone')} placeholder="0300-1234567" autoComplete="tel" {...aria('phone')} />
          </Field>

          <Field id="password" label={t('signup.password', 'Password')} error={errors.password} hint={t('signup.hint', 'At least 8 characters, with a letter and a number.')}>
            <span className="relative block">
              <input
                id="password"
                dir="ltr"
                className={`${input} pe-12 text-start`}
                type={show ? 'text' : 'password'}
                value={f.password}
                onChange={set('password')}
                autoComplete="new-password"
                {...aria('password')}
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
          </Field>

          <Field id="confirm" label={t('signup.confirm', 'Confirm password')} error={errors.confirm}>
            <input
              id="confirm"
              dir="ltr"
              className={`${input} text-start`}
              type={show ? 'text' : 'password'}
              value={f.confirm}
              onChange={set('confirm')}
              autoComplete="new-password"
              {...aria('confirm')}
            />
          </Field>

          <div>
            <label className="flex items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={f.agree}
                onChange={(e) => setF({ ...f, agree: e.target.checked })}
                className="mt-0.5 h-[18px] w-[18px] shrink-0"
                aria-invalid={!!errors.agree}
                aria-describedby={errors.agree ? 'agree-err' : undefined}
              />
              <span>{t('signup.agree', 'I understand that LawSphere supports legal research and does not predict case outcomes.')}</span>
            </label>
            {errors.agree && <p id="agree-err" role="alert" className="mt-1.5 text-sm text-red-700">{errors.agree}</p>}
          </div>

          <button disabled={loading} className="h-[50px] rounded-lg bg-teal-700 text-base font-semibold text-white disabled:opacity-60">
            {loading ? t('signup.creating', 'Creating account…') : t('signup.submit', 'Create account')}
          </button>

          <p className="text-center text-sm text-slate-700">
            {t('signup.have', 'Already have an account?')}{' '}
            <Link to="/login" className="font-semibold text-teal-700 hover:underline">{t('signup.signin', 'Sign in')}</Link>
          </p>
          <p className="text-center text-xs text-slate-600">{t('signup.demoNote', 'Demo: accounts are saved in this browser only.')}</p>
        </form>
      </div>
    </div>
  )
}