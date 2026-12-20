import { useState } from 'react'
import { Clock } from 'lucide-react'
import { useCaseFile } from '../context/CaseFileContext'
import Modal from './Modal'
import { fmtDate } from '../portals/casefile/ui'
import { addDays } from '../utils/dates'

// Police (for an investigation) or forensic (for an examination) ask the judge for a later due date.
// While a request is waiting, the button is replaced by a note. The judge decides on the case page.
export default function MoreTime({ kind, target, caseId }) {
  const cf = useCaseFile()
  const c = cf.caseById(caseId)
  const [open, setOpen] = useState(false)
  const [due, setDue] = useState('')
  const [reason, setReason] = useState('')
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(false)
  if (!c || !target?.due) return null

  const waiting = cf.extensionFor(target.id)
  const last = cf.extensionsFor(caseId).filter((x) => x.targetId === target.id && x.status !== 'Pending')[0]
  if (waiting) return <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-800"><Clock size={14} />{`More time asked until ${fmtDate(waiting.newDue)}. Waiting for the judge.`}</p>

  function send(e) {
    e.preventDefault()
    if (!due || due <= target.due) return setErr('Pick a date later than the current due date.')
    if (reason.trim().length < 10) return setErr('Say why more time is needed.')
    cf.askExtension(kind, target.id, { newDue: due, reason })
    setOpen(false); setSent(true)
  }

  return (
    <div className="mt-2">
      {last && !sent && <p className="mb-1 text-xs text-slate-600">{`Last request for more time: ${last.status.toLowerCase()}${last.note ? ` (${last.note})` : ''}.`}</p>}
      {c.judge ? (
        <button onClick={() => { setOpen(true); setErr(''); setReason(''); setDue(addDays(7, new Date(`${target.due}T00:00:00`))) }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700">
          <Clock size={16} />Ask for more time
        </button>
      ) : <p className="text-xs text-slate-500">No judge is allocated yet, so more time can’t be asked here.</p>}

      {open && (
        <Modal title={`Ask for more time: ${target.id}`} onClose={() => setOpen(false)}>
          <form onSubmit={send} className="space-y-3" noValidate>
            <p className="text-sm text-slate-600">{`Due now: ${fmtDate(target.due)}. The judge (${c.judge.name}) decides.`}</p>
            <label className="block text-sm font-medium">New due date
              <input type="date" value={due} min={addDays(1)} onChange={(e) => { setDue(e.target.value); setErr('') }} className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm" />
            </label>
            <label className="block text-sm font-medium">Why is more time needed?
              <textarea rows={3} value={reason} onChange={(e) => { setReason(e.target.value); setErr('') }} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
            </label>
            {err && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm font-semibold">Cancel</button>
              <button className="min-h-[44px] rounded-lg bg-[#0E1A2B] px-4 text-sm font-semibold text-[#E3C98F]">Send to judge</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
