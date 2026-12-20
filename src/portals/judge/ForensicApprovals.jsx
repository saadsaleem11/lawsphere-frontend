import { useState } from 'react'
import { FlaskConical, Check, Pencil, X, UserPlus } from 'lucide-react'
import { useCaseFile, LAB_STAFF } from '../../context/CaseFileContext'
import Modal from '../../components/Modal'
import { addDays } from '../../utils/dates'

const fmt = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const btn = 'inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-sm font-semibold'

// Forensic requests waiting for the judge on one case. The judge approves, rejects or asks for changes,
// and never writes evidence details. Approval records the court order and sends the request on.
export default function ForensicApprovals({ caseId }) {
  const cf = useCaseFile()
  const c = cf.caseById(caseId)
  const [act, setAct] = useState(null) // { kind: 'approve'|'changes'|'reject'|'invite', ask? }
  const [text, setText] = useState('')
  const [carriedBy, setCarriedBy] = useState('forensic')
  const [due, setDue] = useState(addDays(14))
  const [party, setParty] = useState('lawyer')
  const [err, setErr] = useState('')
  const [flash, setFlash] = useState('')
  if (!c) return null

  const asks = cf.asksFor(caseId)
  const waiting = asks.filter((a) => a.status === 'Awaiting approval')
  const decided = asks.filter((a) => a.status !== 'Awaiting approval')
  const closed = c.stage === 'Judgment' || c.stage === 'Closed'

  const open = (kind, ask) => { setAct({ kind, ask }); setText(''); setErr(''); setCarriedBy('forensic'); setDue(addDays(14)); setParty(c.lawyer ? 'lawyer' : 'police') }
  const done = (m) => { setAct(null); setFlash(m); setTimeout(() => setFlash(''), 4000) }

  function confirm() {
    const { kind, ask } = act
    if (kind === 'approve') {
      cf.decideForensic(ask.id, 'Approved', { carriedBy, due, note: text.trim() })
      return done(`Approved. The order is recorded and ${ask.id} has gone to ${carriedBy === 'police' ? 'the police' : 'the forensic lab'}.`)
    }
    if (kind === 'invite') {
      cf.inviteForensicRequest(caseId, party, text.trim())
      return done(`The ${party === 'police' ? 'police have' : 'counsel has'} been asked to file a forensic request.`)
    }
    if (text.trim().length < 5) return setErr(kind === 'reject' ? 'Give the reason for rejecting.' : 'Say what needs to change.')
    cf.decideForensic(ask.id, kind === 'reject' ? 'Rejected' : 'Changes asked', { note: text.trim() })
    done(kind === 'reject' ? 'Request rejected. The person who asked has been told.' : 'Sent back for changes.')
  }

  return (
    <div id="forensic-approvals" className="mb-5 scroll-mt-24">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold"><FlaskConical size={16} />{`Forensic requests awaiting your approval (${waiting.length})`}</h3>
        {!closed && (c.lawyer || c.officer) && (
          <button onClick={() => open('invite')} className={`${btn} border border-slate-300 bg-white`}><UserPlus size={16} />Ask a party to file a request</button>
        )}
      </div>
      {flash && <p role="status" className="mb-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{flash}</p>}

      {waiting.length === 0 ? <p className="text-sm text-slate-600">No forensic requests are waiting.</p> : (
        <ul className="space-y-3">
          {waiting.map((a) => (
            <li key={a.id} className="rounded-xl border-2 border-[#C9A45C] bg-[#FBF6EA] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{a.id} · {a.exam}</div>
                  <div className="text-xs text-slate-600">Asked by {a.from.name} ({a.from.role === 'police' ? 'police' : 'counsel'}) · {fmt(a.at)} · {a.lab}</div>
                </div>
              </div>
              <table className="mt-3 w-full text-sm">
                <thead><tr className="text-start text-xs text-slate-600"><th className="w-28 pb-1 text-start font-medium">Code</th><th className="pb-1 text-start font-medium">Evidence item</th></tr></thead>
                <tbody>
                  {a.items.map((e) => (
                    <tr key={e.code} className="border-t border-[#E6E1D6] align-top"><td className="py-1.5 font-medium">{e.code}</td><td className="py-1.5">{e.item}{e.seal ? ` · ${e.seal}` : ''}</td></tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-sm"><span className="font-semibold">Why: </span>{a.reason}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => open('approve', a)} className={`${btn} bg-[#0E1A2B] text-[#E3C98F]`}><Check size={16} />Approve</button>
                <button onClick={() => open('changes', a)} className={`${btn} border border-slate-300 bg-white`}><Pencil size={16} />Ask for changes</button>
                <button onClick={() => open('reject', a)} className={`${btn} border border-red-200 bg-white text-red-700`}><X size={16} />Reject</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {decided.length > 0 && (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-slate-600">{`Earlier requests (${decided.length})`}</summary>
          <ul className="mt-2 space-y-1">
            {decided.map((a) => (
              <li key={a.id} className="text-slate-700">{a.id} · {a.exam} · {a.from.name} · <strong>{a.status}</strong>{a.requestId ? ` → ${a.requestId}` : ''}{a.note ? ` · “${a.note}”` : ''}</li>
            ))}
          </ul>
        </details>
      )}

      {act && (
        <Modal
          title={act.kind === 'approve' ? `Approve ${act.ask.id}` : act.kind === 'reject' ? `Reject ${act.ask.id}` : act.kind === 'changes' ? `Ask for changes to ${act.ask.id}` : 'Ask a party to file a forensic request'}
          onClose={() => setAct(null)}
        >
          <div className="space-y-4">
            {act.kind === 'approve' && (
              <>
                <fieldset>
                  <legend className="mb-1 text-sm font-medium">Who carries it out</legend>
                  <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm">
                    <input type="radio" name="by" checked={carriedBy === 'forensic'} onChange={() => setCarriedBy('forensic')} className="mt-1" />
                    <span><strong>The forensic lab directly</strong><br /><span className="text-slate-600">{LAB_STAFF[0].lab} receives the request now.</span></span>
                  </label>
                  <label className={`mt-2 flex items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm ${c.officer ? '' : 'opacity-50'}`}>
                    <input type="radio" name="by" disabled={!c.officer} checked={carriedBy === 'police'} onChange={() => setCarriedBy('police')} className="mt-1" />
                    <span><strong>The police</strong><br /><span className="text-slate-600">{c.officer ? 'The investigating officer collects the items and sends them to the lab.' : 'No officer is assigned to this case.'}</span></span>
                  </label>
                </fieldset>
                <label className="block text-sm font-medium">Report due by
                  <input type="date" value={due} min={addDays(1)} onChange={(e) => setDue(e.target.value)} className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm" />
                </label>
              </>
            )}
            {act.kind === 'invite' && (
              <fieldset>
                <legend className="mb-1 text-sm font-medium">Who should file it</legend>
                {c.lawyer && <label className="flex items-center gap-2 text-sm"><input type="radio" name="party" checked={party === 'lawyer'} onChange={() => setParty('lawyer')} />Counsel ({c.lawyer.name})</label>}
                {c.officer && <label className="mt-1 flex items-center gap-2 text-sm"><input type="radio" name="party" checked={party === 'police'} onChange={() => setParty('police')} />Investigating officer</label>}
              </fieldset>
            )}
            <label className="block text-sm font-medium">
              {act.kind === 'approve' ? 'Note to add to the order (optional)' : act.kind === 'invite' ? 'What the court wants examined (optional)' : act.kind === 'reject' ? 'Reason' : 'What needs to change'}
              <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
            </label>
            {act.kind === 'approve' && <p className="text-xs text-slate-600">An “Order for forensic examination” is recorded in this case and locked. The evidence details come from the request.</p>}
            {err && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2">
              <button onClick={() => setAct(null)} className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm font-semibold">Cancel</button>
              <button onClick={confirm} className={`min-h-[44px] rounded-lg px-4 text-sm font-semibold ${act.kind === 'reject' ? 'bg-red-700 text-white' : 'bg-[#0E1A2B] text-[#E3C98F]'}`}>
                {act.kind === 'approve' ? 'Approve and record order' : act.kind === 'reject' ? 'Reject' : act.kind === 'changes' ? 'Send back' : 'Send'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
