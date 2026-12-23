import { useState } from 'react'
import { FileCheck, CornerUpLeft, CheckCircle2, FileText } from 'lucide-react'
import { useCaseFile, JUDGES } from '../../context/CaseFileContext'
import CourtSelect from '../../components/CourtSelect'
import CaseTracker, { StageBadge } from '../../components/CaseTracker'
import Modal from '../../components/Modal'
import { fmt, fmtDate } from '../casefile/ui'
import { addDays } from '../../utils/dates'

const field = 'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm'
const prefix = { Criminal: 'CR', Civil: 'CV', Family: 'FM', Tax: 'TX', Property: 'CV', Rent: 'RT', Banking: 'BK', Labour: 'LB', Corporate: 'CO', 'Constitutional (writ)': 'WP' }

// Court registry: cases submitted by lawyers (or police challans) wait here.
// Registering gives the court number, allocates the judge and may fix the first hearing.
export default function FilingQueue() {
  const cf = useCaseFile()
  const queue = cf.filingQueue()
  const recent = cf.cases.filter((c) => c.stageDates?.Registered && c.stage !== 'Submitted').sort((a, b) => (b.stageDates.Registered > a.stageDates.Registered ? 1 : -1)).slice(0, 5)
  const [reg, setReg] = useState(null)
  const [ret, setRet] = useState(null)
  const [f, setF] = useState({})
  const [reason, setReason] = useState('')
  const [err, setErr] = useState('')
  const [done, setDone] = useState('')

  function openReg(c) {
    const n = cf.cases.filter((k) => k.links.some((l) => l.kind === 'Court')).length + 30
    setF({ courtNo: `${prefix[c.type] || 'CS'}-${new Date().getFullYear()}-${String(n).padStart(3, '0')}`, court: c.court === 'To be decided' ? '' : c.court, judgeEmail: JUDGES[0].email, hearing: addDays(14) })
    setErr(''); setReg(c)
  }
  function register(e) {
    e.preventDefault()
    if (!/^[A-Z]{2,4}-\d{4}-\d{2,4}$/.test(f.courtNo.trim())) return setErr('Use a court number like CV-2026-031.')
    if (cf.cases.some((k) => k.links.some((l) => l.number === f.courtNo.trim()))) return setErr('This court number is already used.')
    if (f.court.trim().length < 4) return setErr('Choose the court.')
    cf.registerCase(reg.id, { courtNo: f.courtNo.trim(), court: f.court.trim(), judgeEmail: f.judgeEmail, hearing: f.hearing })
    setDone(`${reg.title} registered as ${f.courtNo.trim()}. The lawyer, client and judge have been told.`)
    setReg(null)
  }
  function sendBack(e) {
    e.preventDefault()
    if (reason.trim().length < 8) return setErr('Say what the lawyer needs to fix.')
    cf.returnToLawyer(ret.id, reason.trim())
    setDone(`${ret.title} was returned to the lawyer.`)
    setRet(null); setReason('')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Filing Queue</h1>
      <p className="mb-5 mt-1 text-sm text-slate-600">Cases submitted to court. Check each one, then register it or return it to the lawyer.</p>
      {done && <p role="status" className="mb-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 size={16} />{done}</p>}

      {queue.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <FileCheck size={30} className="mx-auto mb-2 text-slate-400" />
          <p className="font-semibold">The queue is empty</p>
          <p className="text-sm text-slate-600">New submissions appear here and on the bell.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {queue.map((c) => (
            <li key={c.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-slate-600">{c.id} · {c.type} · from {c.lawyer ? c.lawyer.name : c.from}</div>
                  <div className="text-lg font-semibold">{c.title}</div>
                  <div className="text-sm text-slate-600">Submitted {fmt(c.stageDates?.Submitted)} · {c.court}</div>
                </div>
                <StageBadge stage={c.stage} />
              </div>
              {c.summary && <p className="mt-2 text-sm text-slate-700">{c.summary}</p>}
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1"><FileText size={12} />{c.docs.length} document{c.docs.length === 1 ? '' : 's'}</span>
                {c.client?.name && <span className="rounded-full bg-slate-100 px-2.5 py-1">Client: {c.client.name}</span>}
                {c.links.filter((l) => l.kind === 'FIR').map((l) => <span key={l.id} className="rounded-full bg-slate-100 px-2.5 py-1">{l.number}</span>)}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => openReg(c)} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"><FileCheck size={16} />Register case</button>
                {c.lawyer && <button onClick={() => { setRet(c); setErr(''); setReason('') }} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700"><CornerUpLeft size={16} />Return to lawyer</button>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {recent.length > 0 && (
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-2 font-semibold">Recently registered</h2>
          <ul className="divide-y divide-slate-100">
            {recent.map((c) => (
              <li key={c.id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium">{c.title}</span>
                  <span className="text-slate-600">{c.links.filter((l) => l.kind === 'Court').map((l) => l.number).join(', ')} · {c.judge?.name} · {fmtDate(c.stageDates.Registered)}</span>
                </div>
                <CaseTracker c={c} compact />
              </li>
            ))}
          </ul>
        </section>
      )}

      {reg && (
        <Modal title={`Register ${reg.title}`} onClose={() => setReg(null)}>
          <form onSubmit={register} className="space-y-3" noValidate>
            <label className="block text-sm">Court number<input className={`${field} mt-1`} value={f.courtNo} onChange={(e) => { setF({ ...f, courtNo: e.target.value.toUpperCase() }); setErr('') }} dir="ltr" /></label>
            <label className="block text-sm">Court<CourtSelect className={`${field} mt-1`} value={f.court} onChange={(v) => { setF({ ...f, court: v }); setErr('') }} /></label>
            <label className="block text-sm">Allocate to judge
              <select className={`${field} mt-1`} value={f.judgeEmail} onChange={(e) => setF({ ...f, judgeEmail: e.target.value })}>{JUDGES.map((j) => <option key={j.email} value={j.email}>{j.name}</option>)}</select>
            </label>
            <label className="block text-sm">First hearing (optional)<input type="date" className={`${field} mt-1`} value={f.hearing} min={addDays(1)} onChange={(e) => setF({ ...f, hearing: e.target.value })} /></label>
            {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setReg(null)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Cancel</button>
              <button className="min-h-[44px] rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">Register</button>
            </div>
          </form>
        </Modal>
      )}

      {ret && (
        <Modal title="Return to the lawyer" onClose={() => setRet(null)}>
          <form onSubmit={sendBack} className="space-y-3" noValidate>
            <label className="block text-sm">What needs fixing?
              <textarea rows={3} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm" value={reason} onChange={(e) => { setReason(e.target.value); setErr('') }} placeholder="e.g. The signed power of attorney is missing." />
            </label>
            {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRet(null)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Cancel</button>
              <button className="min-h-[44px] rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">Return case</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
