import { useState } from 'react'
import { BadgeCheck, FileText, CheckCircle2, XCircle } from 'lucide-react'
import { useAdminData } from '../../context/AdminDataContext'
import { getRegistered } from '../../data/accounts'
import { todayStr } from '../../utils/dates'

const PROFESSIONAL = ['lawyer', 'judge', 'police', 'forensic']
const TABS = ['Pending', 'Approved', 'Rejected']
const statusStyle = {
  Pending: 'bg-amber-50 text-amber-800',
  Approved: 'bg-emerald-50 text-emerald-800',
  Rejected: 'bg-red-50 text-red-800',
}

export default function ProfessionalVerification() {
  const { verifications, suspended, add, update, setSuspended } = useAdminData()
  const [tab, setTab] = useState('Pending')
  const [notes, setNotes] = useState({})
  const [err, setErr] = useState({})
  const [msg, setMsg] = useState('')

  // People who signed up for a professional role and have no request yet are shown as pending too.
  const known = verifications.map((v) => v.email.toLowerCase())
  const signedUp = getRegistered()
    .filter((u) => PROFESSIONAL.includes(u.role) && !known.includes(u.email.toLowerCase()))
    .map((u) => ({ id: `new-${u.email}`, name: u.name, email: u.email, role: u.role, credential: 'Not provided at sign-up', number: '—', docs: [], submitted: todayStr(), status: 'Pending', note: '', fromSignup: true }))

  const all = [...signedUp, ...verifications]
  const shown = all.filter((v) => v.status === tab).sort((a, b) => b.submitted.localeCompare(a.submitted))

  function decide(v, approve) {
    const note = (notes[v.id] || '').trim()
    if (!approve && note.length < 5) return setErr({ ...err, [v.id]: 'Give the reason for rejecting (at least 5 characters).' })
    if (!window.confirm(`${approve ? 'Approve' : 'Reject'} ${v.name} as ${v.role}?`)) return
    setErr({ ...err, [v.id]: '' })
    const status = approve ? 'Approved' : 'Rejected'
    const action = approve ? 'Approved verification' : 'Rejected verification'
    if (v.fromSignup) {
      const { id: _drop, fromSignup: _f, ...rest } = v
      add('verifications', { ...rest, status, note }, action, v.name)
    } else {
      update('verifications', v.id, { status, note }, action, v.name, approve ? 'Info' : 'Notice')
    }
    // A rejected professional cannot sign in; approving lifts that block.
    const blocked = suspended.includes(v.email.toLowerCase())
    if (!approve && !blocked) setSuspended(v.email, true)
    if (approve && blocked) setSuspended(v.email, false)
    setMsg(`${v.name} ${approve ? 'approved' : 'rejected'}.${approve ? '' : ' Their account is suspended.'}`)
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Professional Verification</h1>
      <p className="mb-4 text-sm text-slate-600">Check the credentials of lawyers, judges, police officers and forensic staff before they get full access.</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={`min-h-[40px] rounded-lg border px-4 text-sm ${tab === t ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700'}`}
          >
            {t} ({all.filter((v) => v.status === t).length})
          </button>
        ))}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <BadgeCheck size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">Nothing {tab.toLowerCase()}</p>
          <p className="text-sm text-slate-600">{tab === 'Pending' ? 'New professional sign-ups will appear here.' : 'Decided requests will appear here.'}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((v) => (
            <li key={v.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{v.name}</div>
                  <div className="text-sm text-slate-600"><span className="capitalize">{v.role}</span> · <span dir="ltr">{v.email}</span></div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[v.status]}`}>{v.status}</span>
              </div>

              <dl className="mt-3 grid gap-2 rounded-lg bg-slate-50 p-3 text-sm sm:grid-cols-3">
                <div><dt className="text-slate-600">Credential</dt><dd className="font-semibold">{v.credential}</dd></div>
                <div><dt className="text-slate-600">Number</dt><dd className="font-semibold" dir="ltr">{v.number}</dd></div>
                <div><dt className="text-slate-600">Submitted</dt><dd className="font-semibold">{v.submitted}</dd></div>
              </dl>

              <div className="mt-3 flex flex-wrap gap-2">
                {v.docs.length === 0 ? (
                  <span className="text-sm text-amber-800">No documents uploaded. Ask for proof before approving.</span>
                ) : (
                  v.docs.map((d) => (
                    <span key={d} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700">
                      <FileText size={14} /> {d}
                    </span>
                  ))
                )}
              </div>

              {v.status === 'Pending' ? (
                <div className="mt-4 space-y-2">
                  <label className="block text-sm font-semibold">Note (required to reject)
                    <input
                      className="mt-1 h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm"
                      value={notes[v.id] || ''}
                      onChange={(e) => setNotes({ ...notes, [v.id]: e.target.value })}
                      placeholder="e.g. Licence number checked with the bar council"
                    />
                  </label>
                  {err[v.id] && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err[v.id]}</div>}
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => decide(v, true)} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
                      <CheckCircle2 size={18} /> Approve
                    </button>
                    <button onClick={() => decide(v, false)} className="flex min-h-[44px] items-center gap-2 rounded-lg border border-red-200 px-4 text-sm font-semibold text-red-700 hover:bg-red-50">
                      <XCircle size={18} /> Reject
                    </button>
                  </div>
                </div>
              ) : (
                v.note && <p className="mt-3 text-sm text-slate-700"><span className="font-semibold">Note:</span> {v.note}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}