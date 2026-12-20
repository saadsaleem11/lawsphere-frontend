import { useState } from 'react'
import { Inbox, Check, X, Clock } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import Modal from '../../components/Modal'
import { fmtDate } from '../casefile/ui'
import { addDays } from '../../utils/dates'

const btn = 'inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-sm font-semibold'

// Everything a party has asked the judge to decide on this case, in one place:
// applications from counsel (bail, adjournment …) and requests for more time from police or forensic.
// Shown only when something is waiting, so the page stays short.
export default function CourtRequests({ caseId }) {
  const cf = useCaseFile()
  const c = cf.caseById(caseId)
  const [act, setAct] = useState(null) // { type: 'app' | 'ext', item, allow }
  const [text, setText] = useState('')
  const [date, setDate] = useState('')
  const [err, setErr] = useState('')
  const [flash, setFlash] = useState('')
  if (!c) return null

  const apps = cf.applicationsFor(caseId).filter((a) => a.status === 'Pending')
  const exts = cf.extensionsFor(caseId).filter((x) => x.status === 'Pending')
  if (!apps.length && !exts.length && !flash) return null

  const open = (type, item, allow) => { setAct({ type, item, allow }); setText(''); setErr(''); setDate(c.nextHearing && c.nextHearing > addDays(0) ? addDays(14) : addDays(7)) }
  const done = (m) => { setAct(null); setFlash(m); setTimeout(() => setFlash(''), 4000) }

  function confirm() {
    const { type, item, allow } = act
    if (!allow && text.trim().length < 5) return setErr('Give the reason.')
    if (type === 'app') {
      const adjourn = allow && item.kind === 'Adjournment'
      if (adjourn && !date) return setErr('Pick the new hearing date.')
      cf.decideApplication(item.id, allow ? 'Allowed' : 'Rejected', { note: text.trim(), newDate: adjourn ? date : '' })
      return done(`Application ${allow ? 'allowed' : 'rejected'}. The order is recorded and counsel and the client have been told.`)
    }
    cf.decideExtension(item.id, allow ? 'Allowed' : 'Rejected', text.trim())
    done(allow ? `More time allowed until ${fmtDate(item.newDue)}.` : 'More time refused.')
  }

  return (
    <section id="court-requests" className="mb-4 scroll-mt-24 rounded-xl border-2 border-[#C9A45C] bg-[#FBF6EA] p-5">
      <h2 className="mb-3 flex items-center gap-2 font-semibold"><Inbox size={18} className="text-[#9C7A33]" />{`Requests to decide (${apps.length + exts.length})`}</h2>
      {flash && <p role="status" className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{flash}</p>}
      <ul className="space-y-3">
        {apps.map((a) => (
          <li key={a.id} className="rounded-lg bg-white p-3 text-sm">
            <div className="font-semibold">{`Application for ${a.kind.toLowerCase()}`}</div>
            <div className="text-xs text-slate-600">{a.id} · {a.from.name} (counsel) · {fmtDate(a.at)}</div>
            <p className="mt-2 whitespace-pre-line text-slate-700">{a.text}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => open('app', a, true)} className={`${btn} bg-[#0E1A2B] text-[#E3C98F]`}><Check size={16} />Allow</button>
              <button onClick={() => open('app', a, false)} className={`${btn} border border-red-200 bg-white text-red-700`}><X size={16} />Reject</button>
            </div>
          </li>
        ))}
        {exts.map((x) => (
          <li key={x.id} className="rounded-lg bg-white p-3 text-sm">
            <div className="flex items-center gap-1.5 font-semibold"><Clock size={15} className="text-[#9C7A33]" />{`More time asked for ${x.targetId}`}</div>
            <div className="text-xs text-slate-600">{x.from.name} ({x.kind === 'forensic' ? 'forensic lab' : 'police'}) · {fmtDate(x.at)}</div>
            <p className="mt-2 flex flex-wrap gap-x-4"><span><span className="text-slate-500">Due now: </span>{fmtDate(x.currentDue)}</span><span><span className="text-slate-500">Asked until: </span><strong>{fmtDate(x.newDue)}</strong></span></p>
            <p className="mt-1 text-slate-700"><span className="font-semibold">Why: </span>{x.reason}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => open('ext', x, true)} className={`${btn} bg-[#0E1A2B] text-[#E3C98F]`}><Check size={16} />Allow</button>
              <button onClick={() => open('ext', x, false)} className={`${btn} border border-red-200 bg-white text-red-700`}><X size={16} />Refuse</button>
            </div>
          </li>
        ))}
      </ul>

      {act && (
        <Modal title={act.type === 'app' ? `${act.allow ? 'Allow' : 'Reject'} the ${act.item.kind.toLowerCase()} application` : `${act.allow ? 'Allow' : 'Refuse'} more time for ${act.item.targetId}`} onClose={() => setAct(null)}>
          <div className="space-y-4">
            {act.type === 'app' && act.allow && act.item.kind === 'Adjournment' && (
              <label className="block text-sm font-medium">New hearing date
                <input type="date" value={date} min={addDays(1)} onChange={(e) => { setDate(e.target.value); setErr('') }} className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm" />
              </label>
            )}
            {act.type === 'ext' && act.allow && <p className="text-sm text-slate-700">{`The new due date becomes ${fmtDate(act.item.newDue)}.`}</p>}
            <label className="block text-sm font-medium">
              {act.allow ? (act.type === 'app' ? 'Note to add to the order (optional)' : 'Note (optional)') : 'Reason'}
              <textarea rows={3} value={text} onChange={(e) => { setText(e.target.value); setErr('') }} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                placeholder={act.type === 'app' && act.allow && act.item.kind === 'Bail' ? 'e.g. Against surety of Rs. 200,000.' : ''} />
            </label>
            {act.type === 'app' && <p className="text-xs text-slate-600">Your decision is recorded as a locked order in this case.</p>}
            {err && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2">
              <button onClick={() => setAct(null)} className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm font-semibold">Cancel</button>
              <button onClick={confirm} className={`min-h-[44px] rounded-lg px-4 text-sm font-semibold ${act.allow ? 'bg-[#0E1A2B] text-[#E3C98F]' : 'bg-red-700 text-white'}`}>{act.allow ? 'Allow' : act.type === 'app' ? 'Reject' : 'Refuse'}</button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  )
}
