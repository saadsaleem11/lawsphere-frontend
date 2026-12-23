import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Scale, Eye, EyeOff, ArrowRight, ArrowLeft, User, Mail, Phone, Lock, CreditCard,
  Briefcase, UserRound, Building2, CalendarDays, Upload, FileCheck, Check, KeyRound,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'
import ThemeToggle from '../components/ThemeToggle'
import LoginShowcase from '../components/auth/LoginShowcase'
import FaceCapture from '../components/auth/FaceCapture'
import { prepareLicenceFile, shrinkImage } from '../components/auth/imageTools'
import CardScan from '../components/auth/CardScan'
import { sameName } from '../utils/cardScan'
import { emailTaken, cnicTaken, registerUser, daysLeft } from '../data/accounts'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CNIC = /^\d{5}-\d{7}-\d$/
const MOBILE = /^(\+92|0)3\d{2}-?\d{7}$/
const COUNCILS = [
  'Punjab Bar Council',
  'Sindh Bar Council',
  'Khyber Pakhtunkhwa Bar Council',
  'Balochistan Bar Council',
  'Islamabad Bar Council',
  'Azad Jammu & Kashmir Bar Council',
  'Gilgit-Baltistan Bar Council',
  'Pakistan Bar Council',
]
// Which courts an advocate may appear in, as printed on the licence card.
const LEVELS = ['Lower Courts', 'High Court', 'Supreme Court']

const box =
  'flex h-12 items-center gap-2.5 rounded-lg border bg-white px-3.5 text-slate-500 transition focus-within:border-[#C9A45C] focus-within:ring-4 focus-within:ring-[#C9A45C]/15 hover:border-[#C9A45C]'
const inner = 'h-full w-full bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400'

const newCode = () => String(Math.floor(100000 + Math.random() * 900000))

function formatCnic(v) {
  const d = v.replace(/\D/g, '').slice(0, 13)
  if (d.length <= 5) return d
  if (d.length <= 12) return `${d.slice(0, 5)}-${d.slice(5)}`
  return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`
}

function Field({ id, label, error, hint, icon: Icon, children }) {
  return (
    <div className="flex flex-col gap-1.5">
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
  const [f, setF] = useState({
    role: 'client', name: '', cnic: '', email: '', phone: '', password: '', confirm: '',
    council: COUNCILS[0], enrolment: '', expiry: '', level: LEVELS[0], enrolledOn: '', barAssociation: '', licenceCard: null, licenceFile: null, selfie: null, agree: false, cnicCard: null, licenceName: '',
  })
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  // A code is empty until the user presses its "Send code" button.
  const [codes, setCodes] = useState({ phone: '', email: '' })
  const [otp, setOtp] = useState({ phone: '', email: '' })
  const [sentAt, setSentAt] = useState({ phone: 0, email: 0 })
  const [nowTick, setNowTick] = useState(() => Date.now())
  const [fileBusy, setFileBusy] = useState(false)

  const isLawyer = f.role === 'lawyer'
  const steps = isLawyer
    ? ['Your details', 'Verify phone and email', 'Face verification', 'Bar Council licence']
    : ['Your details', 'Verify phone and email', 'Face verification']
  const last = step === steps.length - 1

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const aria = (k) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-err` : undefined })
  const today = new Date().toISOString().slice(0, 10)

  function validate() {
    const e = {}
    if (step === 0) {
      if (f.name.trim().length < 2) e.name = t('signup.errName', 'Enter your full name.')
      if (!CNIC.test(f.cnic)) e.cnic = 'Enter your 13-digit CNIC, for example 35202-1234567-1.'
      else if (cnicTaken(f.cnic)) e.cnic = 'An account with this CNIC already exists.'
      else if (f.cnicCard?.expiry && daysLeft(f.cnicCard.expiry) < 1) e.cnic = 'Your CNIC has expired. Renew it with NADRA before signing up.'
      if (!EMAIL.test(f.email.trim())) e.email = t('signup.errEmail', 'Enter a valid email address.')
      else if (emailTaken(f.email)) e.email = t('signup.errTaken', 'An account with this email already exists.')
      if (!MOBILE.test(f.phone.trim())) e.phone = 'Enter a Pakistani mobile number, for example 0300-1234567.'
      if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) {
        e.password = t('signup.errPass', 'Use at least 8 characters, with a letter and a number.')
      }
      if (f.confirm !== f.password) e.confirm = t('signup.errMatch', 'The passwords do not match.')
    }
    if (step === 1) {
      if (!codes.phone) e.otpPhone = 'Press “Send code to your phone” first.'
      else if (otp.phone.trim() !== codes.phone) e.otpPhone = 'That code is not correct.'
      if (!codes.email) e.otpEmail = 'Press “Send code to your email” first.'
      else if (otp.email.trim() !== codes.email) e.otpEmail = 'That code is not correct.'
    }
    if (step === 2 && !f.selfie) e.selfie = 'Complete the face verification to continue.'
    if (step === 3) {
      if (f.enrolment.trim().length < 3) e.enrolment = 'Enter your enrolment or licence number.'
      if (!f.expiry) e.expiry = 'Enter the expiry date shown on your licence card.'
      else if (daysLeft(f.expiry) < 1) e.expiry = 'This licence has expired. Renew it before applying.'
      if (!f.licenceFile) e.licenceFile = 'Upload a photo or PDF of your licence card.'
      if (f.enrolledOn && f.enrolledOn > today) e.enrolledOn = 'The date of enrolment cannot be in the future.'
    }
    if (last && !f.agree) e.agree = t('signup.errAgree', 'Please agree to continue.')
    return e
  }

  // Send (or resend) one code. In the real system the backend sends the SMS or email.
  const WAIT = 30
  function sendCode(kind) {
    setCodes((c) => ({ ...c, [kind]: newCode() }))
    setOtp((o) => ({ ...o, [kind]: '' }))
    setSentAt((s) => ({ ...s, [kind]: Date.now() }))
    setNowTick(Date.now())
    setErrors((e) => ({ ...e, [kind === 'phone' ? 'otpPhone' : 'otpEmail']: undefined }))
  }
  const waitLeft = (kind) => Math.max(0, WAIT - Math.floor((nowTick - sentAt[kind]) / 1000))
  const counting = step === 1 && (waitLeft('phone') > 0 || waitLeft('email') > 0)
  useEffect(() => {
    if (!counting) return undefined
    const id = setInterval(() => setNowTick(Date.now()), 1000)
    return () => clearInterval(id)
  }, [counting])

  function next(ev) {
    ev.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length) return
    if (!last) {
      if (step === 0) {
        // New details: forget any codes sent for the old phone or email.
        setCodes({ phone: '', email: '' }); setOtp({ phone: '', email: '' }); setSentAt({ phone: 0, email: 0 })
      }
      setStep(step + 1)
      return
    }
    setLoading(true)
    setTimeout(() => {
      const user = registerUser({
        ...f,
        licence: isLawyer
          ? {
            council: f.council, enrolment: f.enrolment.trim(), expiry: f.expiry, level: f.level,
            enrolledOn: f.enrolledOn || undefined, barAssociation: f.barAssociation.trim() || undefined,
            hcDate: f.licenceCard?.hcDate || undefined, fatherOnCard: f.licenceCard?.father || undefined,
            nameOnCard: f.licenceName || undefined, cnicOnCard: f.licenceCard?.cnic || undefined, ...f.licenceFile,
          }
          : undefined,
      })
      setUser(user, true)
      navigate(`/${user.role}`)
    }, 600)
  }

  // Details read from a CNIC photo. The person can still change every box.
  async function useCnic(found, file) {
    const photo = await shrinkImage(file, 900, 0.7).catch(() => null)
    setF((prev) => ({
      ...prev,
      name: found.name || prev.name,
      cnic: found.cnic || prev.cnic,
      cnicCard: { father: found.father, dob: found.dob, expiry: found.expiry, photo },
    }))
    setErrors((prev) => ({ ...prev, name: undefined, cnic: undefined }))
  }

  // Details read from a licence card photo; the photo itself becomes the uploaded licence card.
  // Name and CNIC are filled from the licence only when they are still empty.
  async function useLicence(found, file) {
    const prepared = await prepareLicenceFile(file).catch(() => null)
    setF((prev) => ({
      ...prev,
      name: prev.name || found.name || '',
      cnic: prev.cnic || found.cnic || '',
      council: found.council || prev.council,
      enrolment: found.enrolment || prev.enrolment,
      expiry: found.expiry || prev.expiry,
      level: found.level || prev.level,
      enrolledOn: found.enrolledOn || prev.enrolledOn,
      barAssociation: found.barAssociation || prev.barAssociation,
      licenceFile: prepared || prev.licenceFile,
      licenceName: found.name || '',
      licenceCard: { cnic: found.cnic, father: found.father, hcDate: found.hcDate },
    }))
    setErrors((prev) => ({ ...prev, enrolment: undefined, expiry: undefined, licenceFile: undefined, name: undefined, cnic: undefined }))
  }

  async function pickFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setFileBusy(true)
    try {
      const prepared = await prepareLicenceFile(file)
      setF((prev) => ({ ...prev, licenceFile: prepared }))
      setErrors((prev) => ({ ...prev, licenceFile: undefined }))
    } catch (err) {
      setErrors((prev) => ({ ...prev, licenceFile: err.message }))
    } finally {
      setFileBusy(false)
      e.target.value = ''
    }
  }

  const roleCard = (id, Icon, title, text) => {
    const active = f.role === id
    return (
      <button
        type="button"
        aria-pressed={active}
        onClick={() => setF({ ...f, role: id })}
        className={`flex items-start gap-3 rounded-xl border p-3.5 text-start transition ${
          active ? 'border-[#0E1A2B] bg-[#0E1A2B] text-white' : 'border-[#E6E1D6] bg-white text-slate-700 hover:border-[#C9A45C]'
        }`}
      >
        <Icon size={20} className={active ? 'mt-0.5 text-[#E3C98F]' : 'mt-0.5 text-[#9C7A33]'} />
        <span>
          <span className="block text-sm">{title}</span>
          <span className={`block text-xs ${active ? 'text-slate-300' : 'text-slate-500'}`}>{text}</span>
        </span>
      </button>
    )
  }

  return (
    <div className="flex min-h-screen bg-[#FBF9F4]">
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

        <form onSubmit={next} noValidate className="mx-auto my-auto flex w-full max-w-md flex-col gap-4 py-8">
          <div className="ls-up" style={{ animationDelay: '.25s' }}>
            <h1 className="font-serif text-[30px] text-[#0E1A2B]">{t('signup.title', 'Create your account')}</h1>
            <div className="mb-3 mt-2 h-0.5 w-10 bg-gradient-to-r from-[#E3C98F] to-[#A9853F]" />
          </div>

          {/* Progress */}
          <ol className="ls-up flex items-center gap-2" style={{ animationDelay: '.3s' }} aria-label="Sign-up steps">
            {steps.map((label, i) => (
              <li key={label} className="flex flex-1 items-center gap-2">
                <span
                  aria-current={i === step ? 'step' : undefined}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs ${
                    i < step ? 'bg-[#0E1A2B] text-[#E3C98F]' : i === step ? 'border-2 border-[#0E1A2B] text-[#0E1A2B]' : 'border border-[#DAD5C9] text-slate-400'
                  }`}
                >
                  {i < step ? <Check size={14} /> : i + 1}
                </span>
                {i < steps.length - 1 && <span className={`h-px flex-1 ${i < step ? 'bg-[#0E1A2B]' : 'bg-[#DAD5C9]'}`} />}
              </li>
            ))}
          </ol>
          <p className="-mt-1 text-sm text-slate-500">{`Step ${step + 1} of ${steps.length}: ${steps[step]}`}</p>

          {step === 0 && (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                {roleCard('client', UserRound, 'I need legal help', 'Client account, opens straight away')}
                {roleCard('lawyer', Briefcase, "I'm an advocate", 'Needs Bar Council verification')}
              </div>

              <div className={`grid gap-2 ${isLawyer ? 'sm:grid-cols-2' : ''}`}>
                <CardScan kind="cnic" onUse={useCnic} done={!!f.cnicCard} />
                {isLawyer && <CardScan kind="licence" councils={COUNCILS} onUse={useLicence} done={!!f.licenceCard} />}
              </div>
              <p className="-mt-2 text-xs text-slate-500">
                {f.cnicCard || f.licenceCard
                  ? 'Details were read from your card. Check every box below; you can change any of them.'
                  : isLawyer ? 'Scan your CNIC and your Bar Council licence card to fill the form, or type the details yourself.' : 'Scan your CNIC to fill the form, or type the details yourself.'}
              </p>

              <Field id="name" label={t('signup.name', 'Full name')} error={errors.name} icon={User}>
                <input id="name" className={inner} value={f.name} onChange={set('name')} placeholder="As written on your CNIC" autoComplete="name" {...aria('name')} />
              </Field>

              <Field id="cnic" label="CNIC number" error={errors.cnic} icon={CreditCard}>
                <input id="cnic" dir="ltr" inputMode="numeric" className={`${inner} text-start`} value={f.cnic} onChange={(e) => setF({ ...f, cnic: formatCnic(e.target.value) })} placeholder="35202-1234567-1" {...aria('cnic')} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="email" label={t('signup.email', 'Email')} error={errors.email} icon={Mail}>
                  <input id="email" dir="ltr" type="email" className={`${inner} text-start`} value={f.email} onChange={set('email')} placeholder="name@example.com" autoComplete="email" {...aria('email')} />
                </Field>
                <Field id="phone" label="Mobile number" error={errors.phone} icon={Phone}>
                  <input id="phone" dir="ltr" inputMode="tel" className={`${inner} text-start`} value={f.phone} onChange={set('phone')} placeholder="0300-1234567" autoComplete="tel" {...aria('phone')} />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="password" label={t('signup.password', 'Password')} error={errors.password} icon={Lock}>
                  <input id="password" dir="ltr" className={`${inner} text-start`} type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} autoComplete="new-password" {...aria('password')} />
                  <button type="button" aria-label={show ? t('login.hide') : t('login.show')} onClick={() => setShow((v) => !v)} className="text-slate-500 hover:text-[#0E1A2B]">
                    {show ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </Field>
                <Field id="confirm" label={t('signup.confirm', 'Confirm password')} error={errors.confirm} icon={Lock}>
                  <input id="confirm" dir="ltr" className={`${inner} text-start`} type={show ? 'text' : 'password'} value={f.confirm} onChange={set('confirm')} autoComplete="new-password" {...aria('confirm')} />
                </Field>
              </div>
              {!errors.password && <p className="-mt-2 text-xs text-slate-500">{t('signup.hint', 'At least 8 characters, with a letter and a number.')}</p>}
              <p className="text-xs text-slate-500">Judges, police and forensic staff: your account is created by your department.</p>
            </>
          )}

          {step === 1 && (
            <>
              <p className="text-sm text-slate-600">
                We need to check that your phone number and email address are yours. Send a code to each one, then type the codes below.
              </p>
              {[
                { kind: 'phone', err: 'otpPhone', icon: Phone, to: f.phone, send: 'Send code to your phone', boxLabel: 'Code sent to your phone', title: 'Phone number' },
                { kind: 'email', err: 'otpEmail', icon: Mail, to: f.email, send: 'Send code to your email', boxLabel: 'Code sent to your email', title: 'Email address' },
              ].map((ch) => {
                const sent = !!codes[ch.kind]
                const left = waitLeft(ch.kind)
                return (
                  <div key={ch.kind} className="rounded-xl border border-[#DAD5C9] bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <ch.icon size={18} className="shrink-0 text-[#9C7A33]" />
                        <div className="min-w-0">
                          <div className="text-xs text-slate-500">{ch.title}</div>
                          <div dir="ltr" className="truncate text-sm font-medium text-[#0E1A2B]">{ch.to}</div>
                        </div>
                      </div>
                      {!sent ? (
                        <button type="button" onClick={() => sendCode(ch.kind)} className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0E1A2B] px-4 text-sm font-medium text-white hover:bg-[#1B2C44]">
                          {ch.send}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700"><Check size={14} />Code sent</span>
                      )}
                    </div>
                    {sent && (
                      <div className="mt-3 grid gap-2">
                        <div className="rounded-lg border border-dashed border-[#C9A45C] bg-[#FBF6EA] px-3 py-1.5 text-xs text-slate-600">
                          Demo: real SMS and email need the backend. Your code is <b dir="ltr" className="font-medium text-[#0E1A2B]">{codes[ch.kind]}</b>
                        </div>
                        <Field id={ch.err} label={ch.boxLabel} error={errors[ch.err]} icon={KeyRound}>
                          <input id={ch.err} dir="ltr" inputMode="numeric" maxLength={6} className={`${inner} tracking-[.3em]`} value={otp[ch.kind]} onChange={(e) => setOtp({ ...otp, [ch.kind]: e.target.value.replace(/\D/g, '') })} autoComplete={ch.kind === 'phone' ? 'one-time-code' : 'off'} {...aria(ch.err)} />
                        </Field>
                        {left > 0
                          ? <p className="text-xs text-slate-500">{`You can ask for a new code in ${left} seconds.`}</p>
                          : <button type="button" onClick={() => sendCode(ch.kind)} className="self-start text-xs text-[#9C7A33] hover:underline">Send a new code</button>}
                      </div>
                    )}
                    {!sent && errors[ch.err] && <p id={`${ch.err}-err`} role="alert" className="mt-2 text-xs text-red-700">{errors[ch.err]}</p>}
                  </div>
                )
              })}
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-sm text-slate-600">
                Follow the three instructions on screen. This live check stops someone signing up with another person's photo.
              </p>
              <FaceCapture value={f.selfie} onChange={(img) => setF((prev) => ({ ...prev, selfie: img }))} error={errors.selfie} />
            </>
          )}

          {step === 3 && (
            <>
              <p className="text-sm text-slate-600">
                {f.licenceCard ? 'These details were read from your licence card. Check them against the card.' : 'Type the details exactly as they are printed on your Bar Council licence card.'}
              </p>
              {f.licenceCard?.cnic && f.licenceCard.cnic !== f.cnic && (
                <p role="alert" className="-mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">{`The CNIC on the licence card (${f.licenceCard.cnic}) does not match the CNIC you entered (${f.cnic}). Check both; the admin will compare them.`}</p>
              )}
              {f.licenceName && !sameName(f.licenceName, f.name) && (
                <p role="alert" className="-mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">{`The name on the licence card (${f.licenceName}) does not match the name you entered (${f.name}). Check both; the admin will compare them.`}</p>
              )}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="council" className="text-[13px] text-slate-700">Bar Council</label>
                <div className={`${box} border-[#DAD5C9]`}>
                  <Building2 size={17} />
                  <select id="council" className={`${inner} cursor-pointer`} value={f.council} onChange={set('council')}>
                    {COUNCILS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="enrolment" label="Enrolment / licence number" error={errors.enrolment} icon={CreditCard}>
                  <input id="enrolment" dir="ltr" className={`${inner} text-start`} value={f.enrolment} onChange={set('enrolment')} placeholder="LHR/12345/2016" {...aria('enrolment')} />
                </Field>
                <Field id="expiry" label="Licence valid until" error={errors.expiry} icon={CalendarDays}>
                  <input id="expiry" type="date" min={today} className={inner} value={f.expiry} onChange={set('expiry')} {...aria('expiry')} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="level" className="text-[13px] text-slate-700">Advocate of</label>
                  <div className={`${box} border-[#DAD5C9]`}>
                    <Briefcase size={17} />
                    <select id="level" className={`${inner} cursor-pointer`} value={f.level} onChange={set('level')}>
                      {LEVELS.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <Field id="enrolledOn" label="Date of enrolment (optional)" error={errors.enrolledOn} icon={CalendarDays}>
                  <input id="enrolledOn" type="date" max={today} className={inner} value={f.enrolledOn} onChange={set('enrolledOn')} {...aria('enrolledOn')} />
                </Field>
              </div>
              <Field id="barAssociation" label="Bar Association (optional)" icon={Building2}>
                <input id="barAssociation" className={inner} value={f.barAssociation} onChange={set('barAssociation')} placeholder="District Bar Association Lahore" />
              </Field>
              <div className="flex flex-col gap-1.5">
                <span className="text-[13px] text-slate-700">Licence card</span>
                <label className={`flex min-h-[64px] cursor-pointer items-center justify-center gap-2 rounded-lg border-[1.5px] border-dashed bg-white px-3 text-sm transition hover:bg-[#FBF6EA] ${errors.licenceFile ? 'border-red-400' : 'border-[#C9A45C]'} text-[#9C7A33]`}>
                  <input type="file" accept="image/jpeg,image/png,application/pdf" className="sr-only" onChange={pickFile} />
                  {fileBusy ? 'Reading file…' : f.licenceFile ? (
                    <span className="flex items-center gap-2 text-green-700"><FileCheck size={18} /> {f.licenceFile.fileName} (tap to change)</span>
                  ) : (
                    <><Upload size={18} /> Upload a photo or PDF of your licence card (max 2 MB)</>
                  )}
                </label>
                {errors.licenceFile && <p role="alert" className="text-xs text-red-700">{errors.licenceFile}</p>}
              </div>
              <p className="text-xs text-slate-500">
                Your account will be reviewed by the LawSphere admin. You can sign in, but your cases open only after approval.
              </p>
            </>
          )}

          {last && (
            <div>
              <label className="flex items-start gap-2.5 text-[13px] text-slate-600">
                <input type="checkbox" checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })} className="mt-0.5 h-4 w-4 shrink-0 accent-[#0E1A2B]" aria-invalid={!!errors.agree} aria-describedby={errors.agree ? 'agree-err' : undefined} />
                <span>{t('signup.agree', 'I understand that LawSphere supports legal research and does not predict case outcomes.')}</span>
              </label>
              {errors.agree && <p id="agree-err" role="alert" className="mt-1.5 text-xs text-red-700">{errors.agree}</p>}
            </div>
          )}

          <div className="flex gap-3">
            {step > 0 && (
              <button type="button" onClick={() => { setErrors({}); setStep(step - 1) }} className="flex h-12 items-center gap-1.5 rounded-lg border border-[#DAD5C9] bg-white px-4 text-sm text-slate-700 hover:border-[#0E1A2B]">
                <ArrowLeft size={16} className="rtl:rotate-180" /> Back
              </button>
            )}
            <button disabled={loading || fileBusy} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#0E1A2B] text-[15px] tracking-wide text-white transition hover:-translate-y-px hover:bg-[#1B2D47] disabled:opacity-60">
              {loading
                ? t('signup.creating', 'Creating account…')
                : last
                  ? isLawyer ? 'Submit for verification' : t('signup.submit', 'Create account')
                  : 'Continue'}
              {!loading && <ArrowRight size={17} className="text-[#E3C98F] rtl:rotate-180" />}
            </button>
          </div>

          <p className="text-[13px] text-slate-500">
            {t('signup.have', 'Already have an account?')}{' '}
            <Link to="/login" className="text-[#9C7A33] hover:underline">{t('signup.signin', 'Sign in')}</Link>
          </p>
          <p className="text-xs text-slate-400">{t('signup.demoNote', 'Demo: accounts are saved in this browser only.')}</p>
        </form>
      </div>

      <div className="hidden lg:block lg:w-1/2">
        <div className="sticky top-0 h-screen">
          <LoginShowcase className="h-full" />
        </div>
      </div>
    </div>
  )
}
