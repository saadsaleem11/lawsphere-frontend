import { useState } from 'react'
import { Inbox, PackageCheck, Undo2 } from 'lucide-react'
import { useForensicData } from '../../context/ForensicDataContext'

const STAGES = ['New', 'Examination', 'Reporting', 'Approved', 'Released', 'Rejected']
const stageStyle = {
  New: 'bg-amber-50 text-amber-800',
  Examination: 'bg-indigo-50 text-indigo-800',
  Reporting: 'bg-sky-50 text-sky-800',
  Approved: 'bg-teal-50 text-teal-800',
  Released: 'bg-emerald-50 text-emerald-800',
  Rejected: 'bg-slate-100 text-slate-600',
}
const CONDITIONS = ['Sealed, intact', 'Seal broken', 'Packaging damaged', 'Label missing']

const input = 'h-10 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'

export default function ExaminationRequests() {
  const { cases, evOf, firOf, receive, reject } = useForensicData()
  const [stage, setStage] = useState('New')
  const [openId, setOpenId] = useState(null)
  const [cond, setCond] = useState({})
  const [mode, setMode] = useState('')
  const [reason, setReason] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const shown = [...cases]
    .sort((a, b) => (b.priority === 'Urgent') - (a.priority === 'Urgent') || b.sent.localeCompare(a.sent))
    .filter((c) => !stage || c.stage === stage)

  function open(c) {
    setMsg('')
    setErr('')
    setMode('')
    setReason('')
    setCond(Object.fromEntries(c.evidenceIds.map((id) => [id, CONDITIONS[0]])))
    setOpenId(openId === c.id ? null : c.id)
  }

  function doReceive(c) {
    if (c.evidenceIds.length === 0) return setErr('This request lists no evidence items, so there is nothing to receive.')
    receive(c, cond)
    setOpenId(null)
    setMsg(`${c.code} received. ${c.evidenceIds.length} item${c.evidenceIds.length === 1 ? '' : 's'} added to the Evidence Register.`)
  }

  function doReject(c) {
    if (reason.trim().length < 5) return setErr('Give the reason for returning the request (at least 5 characters).')
    if (!window.confirm(`Return ${c.code} to the police?`)) return
    reject(c, reason.trim())
    setOpenId(null)
    setMsg(`${c.code} returned to the police.`)
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Examination Requests</h1>
      <p className="mb-4 text-sm text-slate-600">Requests received from authorized agencies. Urgent ones come first.</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {['', ...STAGES].map((s) => (
          <button
            key={s || 'all'}
            type="button"
            aria-pressed={stage === s}
            onClick={() => setStage(s)}
            className={`min-h-[40px] rounded-lg border px-3 text-sm ${
              stage === s ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {s || 'All'} ({s ? cases.filter((c) => c.stage === s).length : cases.length})
          </button>
        ))}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Inbox size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No requests here</p>
          <p className="text-sm text-slate-600">{stage === 'New' ? 'New requests from the police will appear here.' : 'Try another filter.'}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((c) => {
            const isOpen = openId === c.id
            const fir = firOf(c.firId)
            return (
              <li key={c.id} className="rounded-xl border border-slate-200 bg-white">
                <button onClick={() => open(c)} aria-expanded={isOpen} className="w-full p-5 text-start">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold">{c.code} · {c.exam}</div>
                      <div className="text-sm text-slate-600">
                        From {fir?.station || 'Police'} · {fir?.number} · sent {c.sent}
                        {c.priority === 'Urgent' && <span className="font-semibold text-red-700"> · Urgent</span>}
                      </div>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs ${stageStyle[c.stage]}`}>{c.stage}</span>
                  </div>
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t border-slate-100 p-5 text-sm">
                    <div><span className="font-semibold">Offence:</span> {fir?.offence} ({fir?.sections})</div>
                    {c.note && <div><span className="font-semibold">Instructions:</span> {c.note}</div>}
                    {c.lab?.rejected && <div className="rounded-lg bg-slate-50 p-3"><span className="font-semibold">Returned:</span> {c.lab.rejected}</div>}

                    <div>
                      <div className="mb-2 font-semibold">Evidence items ({c.evidenceIds.length})</div>
                      {c.evidenceIds.length === 0 ? (
                        <p className="text-slate-600">No items listed.</p>
                      ) : (
                        <ul className="space-y-2">
                          {c.evidenceIds.map((id) => {
                            const ev = evOf(id)
                            const labItem = c.lab?.items?.[id]
                            return (
                              <li key={id} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-3">
                                <div className="min-w-0 flex-1">
                                  <div className="font-semibold">{ev?.code} · {ev?.item}</div>
                                  <div className="text-slate-600">{ev?.type}{labItem ? ` · ${labItem.labNo} · ${labItem.condition}` : ''}</div>
                                </div>
                                {c.stage === 'New' && (
                                  <label className="flex items-center gap-2 font-semibold">Condition
                                    <select className={`${input} w-auto`} value={cond[id] || CONDITIONS[0]} onChange={(e) => setCond({ ...cond, [id]: e.target.value })}>
                                      {CONDITIONS.map((x) => <option key={x}>{x}</option>)}
                                    </select>
                                  </label>
                                )}
                              </li>
                            )
                          })}
                        </ul>
                      )}
                    </div>

                    {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{err}</div>}

                    {c.stage === 'New' && mode !== 'reject' && (
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => doReceive(c)} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 font-semibold text-white">
                          <PackageCheck size={18} /> Receive and register
                        </button>
                        <button onClick={() => { setMode('reject'); setErr('') }} className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 px-4 font-semibold text-slate-800">
                          <Undo2 size={18} /> Return to police
                        </button>
                      </div>
                    )}

                    {c.stage === 'New' && mode === 'reject' && (
                      <div className="space-y-2 rounded-lg bg-slate-50 p-3">
                        <label htmlFor={`rs-${c.id}`} className="font-semibold">Reason for returning</label>
                        <input id={`rs-${c.id}`} className={input} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Seal broken, sample insufficient" />
                        <div className="flex gap-2">
                          <button onClick={() => doReject(c)} className="min-h-[44px] rounded-lg bg-red-700 px-4 font-semibold text-white">Return request</button>
                          <button onClick={() => { setMode(''); setErr('') }} className="min-h-[44px] rounded-lg px-4 font-semibold text-slate-700 hover:bg-slate-100">Cancel</button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}