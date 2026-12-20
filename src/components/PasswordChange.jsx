import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { changePassword } from '../data/accounts'

const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

// Change the signed-in user's password. Used on every portal's settings page.
export default function PasswordChange() {
  const { user } = useAuth()
  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')

  function save(e) {
    e.preventDefault()
    setOk('')
    if (!cur) return setErr('Enter your current password.')
    if (next === cur) return setErr('The new password must be different from the current one.')
    if (next !== again) return setErr('The new passwords do not match.')
    const problem = changePassword(user.email, cur, next)
    if (problem) return setErr(problem)
    setErr(''); setCur(''); setNext(''); setAgain('')
    setOk('Password changed. Use the new password the next time you sign in.')
  }

  return (
    <form onSubmit={save} noValidate className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
      <h2 className="mb-1 flex items-center gap-2 font-semibold"><KeyRound size={18} className="text-[#B8913F]" />Change password</h2>
      <p className="mb-4 text-sm text-slate-600">At least 8 characters, with a letter and a number.</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className={label}>Current password<input className={input} type="password" dir="ltr" value={cur} onChange={(e) => { setCur(e.target.value); setErr('') }} autoComplete="current-password" /></label>
        <label className={label}>New password<input className={input} type="password" dir="ltr" value={next} onChange={(e) => { setNext(e.target.value); setErr('') }} autoComplete="new-password" /></label>
        <label className={label}>Confirm new password<input className={input} type="password" dir="ltr" value={again} onChange={(e) => { setAgain(e.target.value); setErr('') }} autoComplete="new-password" /></label>
      </div>
      {err && <div role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
      {ok && <div role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{ok}</div>}
      <button className="mt-4 min-h-[44px] rounded-lg bg-teal-700 px-6 text-sm font-semibold text-white">Change password</button>
    </form>
  )
}
