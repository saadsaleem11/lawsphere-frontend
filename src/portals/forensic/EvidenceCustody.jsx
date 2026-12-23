import { useState } from 'react'
import { PackageCheck, ArrowLeftRight } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import { Badge, Empty, PageHeader, fmt, input, primary, secondary } from '../casefile/ui'

const PLACES = ['Lab evidence room', 'DNA section', 'Fingerprint section', 'Document examination section', 'Digital forensics section', 'Ballistics section', 'Returned to police', 'Returned to the court']

// Receive sealed evidence (seal and condition) and record every transfer.
// Items still with the police (court order carried out by police) can't be received yet.
export default function EvidenceCustody() {
  const { myRequests, receiveEvidence, transferEvidence, caseById } = useCaseFile()
  const [showDone, setShowDone] = useState(false)
  const all = myRequests()
  const reqs = all.filter((r) => showDone || r.status !== 'Completed')
  const [open, setOpen] = useState(null) // { mode, reqId, code }
  const [f, setF] = useState({ seal: '', condition: '', to: '', note: '' })
  const [err, setErr] = useState('')

  function start(mode, reqId, code, seal = '') { setOpen({ mode, reqId, code }); setF({ seal, condition: '', to: '', note: '' }); setErr('') }
  function save() {
    if (open.mode === 'receive') {
      if (!f.seal.trim() || !f.condition.trim()) return setErr('Record the seal and the condition on receipt.')
      receiveEvidence(open.reqId, open.code, f)
    } else {
      if (!f.to.trim()) return setErr('Where is the item going?')
      transferEvidence(open.reqId, open.code, f)
    }
    setOpen(null)
  }

  return (
    <div className="max-w-5xl space-y-5">
      <PageHeader title="Evidence Receipt & Chain of Custody" sub="Record each item as it arrives, with seal and condition, and every move after that.">
        {all.some((r) => r.status === 'Completed') && (
          <label className="flex min-h-[40px] items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} className="h-5 w-5 accent-[#0E1A2B]" />Show completed</label>
        )}
      </PageHeader>
      <datalist id="custody-places">{PLACES.map((x) => <option key={x} value={x} />)}</datalist>
      {reqs.length === 0 ? <Empty>No open requests assigned to you.</Empty> : reqs.map((r) => (
        <section key={r.id} className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-semibold">{r.id} · {r.exam}</h2>
              <div className="text-xs text-slate-600">{caseById(r.caseId)?.title} · {r.source === 'police' ? 'From the police' : 'From the court'}</div>
            </div>
            <Badge status={r.status} />
          </div>
          {r.status === 'Awaiting police' && <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">The police are collecting these items under the court order. You can record receipt once they send them.</p>}
          <ul className="space-y-3">
            {r.evidence.map((e) => {
              const log = r.custody.filter((c) => c.code === e.code)
              const isOpen = open && open.reqId === r.id && open.code === e.code
              return (
                <li key={e.code} className="rounded-lg border border-slate-200 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 text-sm"><span className="font-semibold">{e.code}</span> · {e.item}{e.received && <div className="text-slate-600">Seal: {e.seal} · Condition: {e.condition}</div>}</div>
                    <Badge status={e.received ? 'Evidence received' : 'Assigned'} />
                  </div>
                  {!e.received && e.seal && <div className="mt-1 text-xs text-slate-600">{`Seal written by the police: ${e.seal}`}</div>}
                  {log.length > 0 && (
                    <ol className="mt-3 space-y-1 border-s-2 border-slate-200 ps-3 text-sm">
                      {log.map((c) => <li key={c.id}><span className="text-slate-500">{fmt(c.at)}</span> · {c.from} → <span className="font-medium">{c.to}</span> · {c.by}{c.note ? <> · <span>{c.note}</span></> : null}</li>)}
                    </ol>
                  )}
                  {!isOpen && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {!e.received && r.status !== 'Awaiting police' && <button onClick={() => start('receive', r.id, e.code, e.seal)} className={primary}><PackageCheck size={16} />Record receipt</button>}
                      {e.received && <button onClick={() => start('move', r.id, e.code)} className={secondary}><ArrowLeftRight size={16} />Record transfer</button>}
                    </div>
                  )}
                  {isOpen && (
                    <div className="mt-3 grid gap-3 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
                      {open.mode === 'receive' ? (
                        <>
                          <label className="text-sm">Seal number and state<input className={`${input} mt-1`} value={f.seal} onChange={(ev) => setF({ ...f, seal: ev.target.value })} placeholder="Seal PS-City-0152, intact" /><span className="mt-1 block text-xs text-slate-500">Check it matches the seal on the parcel. Add “intact” or “broken”.</span></label>
                          <label className="text-sm">Condition on receipt<input className={`${input} mt-1`} value={f.condition} onChange={(ev) => setF({ ...f, condition: ev.target.value })} placeholder="Sealed parcel, dry" /></label>
                        </>
                      ) : (
                        <label className="text-sm">Moved to<input list="custody-places" className={`${input} mt-1`} value={f.to} onChange={(ev) => setF({ ...f, to: ev.target.value })} placeholder="Pick or type a place" /></label>
                      )}
                      <label className="text-sm">Note (optional)<input className={`${input} mt-1`} value={f.note} onChange={(ev) => setF({ ...f, note: ev.target.value })} /></label>
                      {err && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{err}</p>}
                      <div className="flex flex-wrap gap-2 sm:col-span-2">
                        <button onClick={save} className={primary}>Save</button>
                        <button onClick={() => setOpen(null)} className={secondary}>Cancel</button>
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
