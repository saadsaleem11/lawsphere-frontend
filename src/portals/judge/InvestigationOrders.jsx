import { useState } from 'react'
import { ShieldAlert, Plus, Check, RotateCcw } from 'lucide-react'
import { useCaseFile, OFFICERS } from '../../context/CaseFileContext'
import Modal from '../../components/Modal'
import { Badge, fmtDate } from '../casefile/ui'
import { addDays, isOverdue, daysUntil } from '../../utils/dates'

const btn = 'inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-sm font-semibold'

// The judge orders the investigating officer to look into something, and reviews the report that comes back.
// The order is recorded and locked. The lawyer and client see one line in the timeline.
export default function InvestigationOrders({ caseId }) {
  const cf = useCaseFile()
  const c = cf.caseById(caseId)
  const [act, setAct] = useState(null) // { kind: 'order' | 'more' | 'accept', inv? }
  const [text, setText] = useState('')
  const [due, setDue] = useState(addDays(7))
  const [err, setErr] = useState('')
  const [flash, setFlash] = useState('')
  if (!c) return null

  const list = cf.investigationsFor(caseId)
  const closed = c.stage === 'Judgment' || c.stage === 'Closed'
  const officer = OFFICERS.find((o) => o.email === c.officer)

  const open = (kind, inv) => { setAct({ kind, inv }); setText(''); setErr(''); setDue(addDays(7)) }
  const done = (m) => { setAct(null); setFlash(m); setTimeout(() => setFlash(''), 4000) }

  function confirm() {
    if (act.kind === 'order') {
      if (text.trim().length < 10) return setErr('Write what the police should investigate.')
      cf.orderInvestigation(caseId, { instruction: text, due })
      return done(`Order recorded. ${officer?.name || 'The officer'} has been told.`)
    }
    if (act.kind === 'more') {
      if (text.trim().length < 5) return setErr('Say what more is needed.')
      cf.reviewInvestigation(act.inv.id, 'More asked', text.trim())
      return done('Sent back to the police.')
    }
    cf.reviewInvestigation(act.inv.id, 'Completed')
    done('Report accepted.')
  }

  return (
    <div id="police-investigation" className="mb-5 scroll-mt-24">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold"><ShieldAlert size={16} />{`Police investigation (${list.length})`}</h3>
        {!closed && (
          <button onClick={() => open('order')} disabled={!officer} className={`${btn} bg-[#0E1A2B] text-[#E3C98F] disabled:opacity-50`}><Plus size={16} />Order police investigation</button>
        )}
      </div>
      {!officer && !closed && <p className="mb-2 text-xs text-slate-600">No investigating officer is assigned to this case, so an investigation can’t be ordered.</p>}
      {flash && <p role="status" className="mb-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{flash}</p>}

      {list.length === 0 ? <p className="text-sm text-slate-600">No investigation has been ordered in this case.</p> : (
        <ul className="space-y-2">
          {list.map((x) => {
            const last = x.reports[x.reports.length - 1]
            const toReview = x.status === 'Report submitted'
            return (
              <li key={x.id} className={`rounded-lg p-3 text-sm ${toReview ? 'border-2 border-[#C9A45C] bg-[#FBF6EA]' : 'border border-slate-200'}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold">{x.id} · due {fmtDate(x.due)}{['Ordered', 'More asked'].includes(x.status) && isOverdue(x.due) && <span className="ms-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">{`${-daysUntil(x.due)} day${daysUntil(x.due) === -1 ? '' : 's'} overdue`}</span>}</div>
                    <div className="text-xs text-slate-600">Ordered {fmtDate(x.at)} · {OFFICERS.find((o) => o.email === x.officer)?.name || x.officer}</div>
                  </div>
                  <Badge status={x.status} />
                </div>
                <p className="mt-2"><span className="font-semibold">Order: </span>{x.instruction}</p>
                {x.status === 'More asked' && x.note && <p className="mt-1 text-slate-700"><span className="font-semibold">You asked for more: </span>{x.note}</p>}
                {last && (
                  <div className="mt-2 rounded-lg bg-white p-3">
                    <div className="text-xs text-slate-600">{`Report ${x.reports.length > 1 ? `${x.reports.length} ` : ''}from ${last.by} · ${fmtDate(last.at)}`}</div>
                    <p className="mt-1 whitespace-pre-line">{last.text}</p>
                    {last.fileName && <div className="mt-1 text-xs text-slate-500">Attachment: {last.fileName}</div>}
                  </div>
                )}
                {toReview && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => open('accept', x)} className={`${btn} bg-[#0E1A2B] text-[#E3C98F]`}><Check size={16} />Accept report</button>
                    <button onClick={() => open('more', x)} className={`${btn} border border-slate-300 bg-white`}><RotateCcw size={16} />Ask for more</button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {act && (
        <Modal title={act.kind === 'order' ? 'Order police investigation' : act.kind === 'more' ? `Ask for more on ${act.inv.id}` : `Accept the report for ${act.inv.id}?`} onClose={() => setAct(null)} wide={act.kind === 'order'}>
          <div className="space-y-4">
            {act.kind === 'order' && <p className="text-sm text-slate-600">To: {officer?.name}, {officer?.station}</p>}
            {act.kind !== 'accept' ? (
              <label className="block text-sm font-medium">
                {act.kind === 'order' ? 'What should the police investigate?' : 'What more is needed?'}
                <textarea rows={4} value={text} onChange={(e) => { setText(e.target.value); setErr('') }} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  placeholder={act.kind === 'order' ? 'e.g. Record the statement of the shopkeeper who saw the accused, and collect the CCTV footage of the street.' : ''} />
              </label>
            ) : <p className="text-sm text-slate-700">The investigation is marked complete and the officer is told.</p>}
            {act.kind === 'order' && (
              <label className="block text-sm font-medium">Report due by
                <input type="date" value={due} min={addDays(1)} onChange={(e) => setDue(e.target.value)} className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm" />
              </label>
            )}
            {act.kind === 'order' && <p className="text-xs text-slate-600">An “Order for police investigation” is recorded in this case and locked. The lawyer and client see one line in the timeline.</p>}
            {err && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2">
              <button onClick={() => setAct(null)} className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm font-semibold">Cancel</button>
              <button onClick={confirm} className="min-h-[44px] rounded-lg bg-[#0E1A2B] px-4 text-sm font-semibold text-[#E3C98F]">
                {act.kind === 'order' ? 'Record order' : act.kind === 'more' ? 'Send back' : 'Accept report'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
