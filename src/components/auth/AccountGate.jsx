import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Hourglass, XCircle, AlertTriangle, CheckCircle2, Circle, Clock, Upload, FileCheck, LogOut, RefreshCw, Scale } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { findUser, accountStatus, daysLeft, renewLicence } from '../../data/accounts'
import { prepareLicenceFile } from './imageTools'

const fmt = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

function RenewForm({ user, onDone }) {
  const [enrolment, setEnrolment] = useState(user.licence?.enrolment || '')
  const [expiry, setExpiry] = useState('')
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const today = new Date().toISOString().slice(0, 10)

  async function pick(e) {
    const f = e.target.files?.[0]
    if (!f) return
    setBusy(true)
    setError('')
    try {
      setFile(await prepareLicenceFile(f))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  function submit(e) {
    e.preventDefault()
    if (enrolment.trim().length < 3) return setError('Enter your enrolment or licence number.')
    if (!expiry || daysLeft(expiry) < 1) return setError('Enter the new expiry date. It must be in the future.')
    if (!file) return setError('Upload your renewed licence card.')
    renewLicence(user.email, { enrolment: enrolment.trim(), expiry, ...file })
    onDone()
  }

  const input = 'h-11 w-full rounded-lg border border-[#DAD5C9] bg-white px-3 text-sm outline-none focus:border-[#C9A45C]'
  return (
    <form onSubmit={submit} className="mt-5 flex flex-col gap-3 text-start">
      <label className="text-[13px] text-slate-700">
        Enrolment / licence number
        <input dir="ltr" className={`${input} mt-1`} value={enrolment} onChange={(e) => setEnrolment(e.target.value)} />
      </label>
      <label className="text-[13px] text-slate-700">
        New expiry date
        <input type="date" min={today} className={`${input} mt-1`} value={expiry} onChange={(e) => setExpiry(e.target.value)} />
      </label>
      <label className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-lg border-[1.5px] border-dashed border-[#C9A45C] bg-white px-3 text-sm text-[#9C7A33]">
        <input type="file" accept="image/jpeg,image/png,application/pdf" className="sr-only" onChange={pick} />
        {busy ? 'Reading file…' : file ? <span className="flex items-center gap-2 text-green-700"><FileCheck size={17} />{file.fileName}</span> : <><Upload size={17} />Upload renewed licence card</>}
      </label>
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
      <button disabled={busy} className="h-11 rounded-lg bg-[#0E1A2B] text-sm text-white hover:bg-[#1B2D47] disabled:opacity-60">Submit for review</button>
    </form>
  )
}

function StatusScreen({ status, user, onSignOut, onRefresh }) {
  const [renewing, setRenewing] = useState(false)
  const icon = {
    pending: <Hourglass size={26} />,
    rejected: <XCircle size={26} />,
    expired: <AlertTriangle size={26} />,
  }[status]
  const title = {
    pending: user.licence?.renewal ? 'Renewal under review' : 'Application under review',
    rejected: 'Application not approved',
    expired: 'Your licence has expired',
  }[status]

  const stepRow = (done, active, text) => (
    <div className={`flex items-center gap-2 ${done || active ? 'text-slate-700' : 'text-slate-400'}`}>
      {done ? <CheckCircle2 size={16} className="text-green-700" /> : active ? <Clock size={16} className="text-[#B8913F]" /> : <Circle size={16} />}
      {text}
    </div>
  )

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF9F4] px-6 py-6">
      <div className="flex items-center gap-2.5 text-[#0E1A2B]">
        <span className="flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-[#B8913F] text-[#B8913F]"><Scale size={18} /></span>
        <span className="font-serif text-xl">LawSphere</span>
      </div>
      <div className="mx-auto my-auto w-full max-w-md rounded-2xl border border-[#E6E1D6] bg-white p-8 text-center">
        <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border-[1.5px] ${status === 'pending' ? 'border-[#C9A45C] text-[#B8913F]' : 'border-red-300 text-red-700'}`}>{icon}</div>
        <h1 className="font-serif text-2xl text-[#0E1A2B]">{title}</h1>
        <div className="mx-auto my-3 h-0.5 w-10 bg-gradient-to-r from-[#E3C98F] to-[#A9853F]" />

        {status === 'pending' && (
          <>
            <p className="text-sm leading-relaxed text-slate-600">
              We're checking your {user.licence?.council || 'Bar Council'} licence. This usually takes 1–2 working days.
            </p>
            <div className="mx-auto mt-5 flex w-fit flex-col gap-2 text-start text-sm">
              {stepRow(true, false, 'Account created')}
              {stepRow(true, false, 'Phone, email and face verified')}
              {stepRow(true, false, 'Licence uploaded')}
              {stepRow(false, true, 'Admin verification')}
              {stepRow(false, false, 'Lawyer portal unlocked')}
            </div>
          </>
        )}

        {status === 'rejected' && (
          <>
            <p className="text-sm text-slate-600">The admin could not verify your licence.</p>
            {user.rejectReason && <p className="mt-3 rounded-lg bg-red-50 p-3 text-start text-sm text-red-800">Reason: {user.rejectReason}</p>}
            {renewing ? <RenewForm user={user} onDone={onRefresh} /> : (
              <button onClick={() => setRenewing(true)} className="mt-5 h-11 w-full rounded-lg bg-[#0E1A2B] text-sm text-white hover:bg-[#1B2D47]">Correct and resubmit</button>
            )}
          </>
        )}

        {status === 'expired' && (
          <>
            <p className="text-sm leading-relaxed text-slate-600">
              Your licence expired on {fmt(user.licence?.expiry)}. Your cases and clients are kept safe. Upload your renewed licence to unlock your account.
            </p>
            {renewing ? <RenewForm user={user} onDone={onRefresh} /> : (
              <button onClick={() => setRenewing(true)} className="mt-5 h-11 w-full rounded-lg bg-[#0E1A2B] text-sm text-white hover:bg-[#1B2D47]">Renew my licence</button>
            )}
          </>
        )}

        <div className="mt-6 flex justify-center gap-5 text-sm">
          <button onClick={onRefresh} className="flex items-center gap-1.5 text-[#9C7A33] hover:underline"><RefreshCw size={14} />Check again</button>
          <button onClick={onSignOut} className="flex items-center gap-1.5 text-slate-600 hover:underline"><LogOut size={14} />Sign out</button>
        </div>
      </div>
    </div>
  )
}

// Wraps a portal. Lawyers who are pending, rejected or expired see a status screen instead.
export default function AccountGate({ role, children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [, setTick] = useState(0)

  if (role !== 'lawyer' || !user) return children

  const fresh = findUser(user.email) || user
  const status = accountStatus(fresh)

  if (status === 'active') {
    const left = daysLeft(fresh.licence?.expiry)
    return (
      <>
        {left <= 30 && (
          <div role="status" className="flex items-center justify-center gap-2 bg-amber-50 px-4 py-2 text-sm text-amber-900">
            <AlertTriangle size={16} />
            Your licence expires on {fmt(fresh.licence.expiry)} ({left} day{left === 1 ? '' : 's'} left). Renew it to keep access.
          </div>
        )}
        {children}
      </>
    )
  }

  return (
    <StatusScreen
      status={status}
      user={fresh}
      onRefresh={() => setTick((n) => n + 1)}
      onSignOut={() => {
        logout()
        navigate('/login')
      }}
    />
  )
}
