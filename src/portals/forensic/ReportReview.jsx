import { useState } from 'react'
import { ShieldCheck, CheckCircle2, Undo2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useForensicData, ANALYSTS } from '../../context/ForensicDataContext'

const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'

export default function ReportReview() {
  const { user } = useAuth()
  const { cases, evOf, firOf, review } = useForensicData()
  const [state, setState] = useState({})
  const [err, setErr] = useState({})
  const [msg, setMsg] = useState('')

  const waiting = cases.filter((c) => c.lab?.report?.status === 'In review')
  const recent = cases
    .filter((c) => c.lab?.report?.approvedOn)
    .sort((a, b) => b.lab.report.approvedOn.localeCompare(a.lab.report.approvedOn))
    .slice(0, 5)

  // A report must be approved by someone other than the analyst who wrote it.
  const reviewersFor = (c) => ANALYSTS.filter((a) => a !== c.lab.analyst)
  const get = (c) => state[c.id] || { reviewer: reviewersFor(c).includes(user.name) ? user.name : reviewersFor(c)[0], comments: '' }
  const set = (c, patch) => setState({ ...state, [c.id]: { ...get(c), ...patch } })

  function decide(c, approve) {
    const s = get(c)
    if (!approve && s.comments.trim().length < 5) return setErr({ ...err, [c.id]: 'Write what needs to change (at least 5 characters).' })
    if (approve && !window.confirm(`Approve the report for ${c.code}? It can then be released to authorized recipients.`)) return
    setErr({ ...err, [c.id]: '' })
    review(c, approve, s.comments.trim(), s.reviewer)
    setMsg(approve ? `${c.code} approved by ${s.reviewer}. Release it from Authorized Case Sharing.` : `${c.code} returned to ${c.lab.analyst} for changes.`)
  }

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Report Review &amp; Approval</h1>
        <p className="text-sm text-slate-600">A second analyst checks every report before it can be released.</p>
      </div>

      {msg && <div role="status" className="rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {waiting.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <ShieldCheck size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No reports waiting for review</p>
          <p className="text-sm text-slate-600">Reports submitted from Forensic Reports will appear here.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {waiting.map((c) => {
            const r = c.lab.report
            const s = get(c)
            const items = Object.entries(c.lab.items || {}).map(([id, li]) => `${li.labNo} (${evOf(Number(id))?.item || 'item'})`)
            return (
              <li key={c.id} className="rounded-xl border border-amber-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{c.code} · {c.exam}</div>
                    <div className="text-sm text-slate-600">{firOf(c.firId)?.number} · written by {c.lab.analyst}</div>
                  </div>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-800">In review</span>
                </div>

                <dl className="mt-3 space-y-2 rounded-lg bg-slate-50 p-4 text-sm">
                  <div><dt className="inline font-semibold">Items: </dt><dd className="inline">{items.join(', ') || 'None'}</dd></div>
                  <div><dt className="inline font-semibold">Tests: </dt><dd className="inline">{(c.lab.tests || []).join(', ')}</dd></div>
                  <div><dt className="font-semibold">Findings</dt><dd className="whitespace-pre-wrap break-words">{r.findings}</dd></div>
                  <div><dt className="font-semibold">Conclusion</dt><dd className="whitespace-pre-wrap break-words">{r.conclusion}</dd></div>
                </dl>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">Reviewed by
                    <select className={input} value={s.reviewer} onChange={(e) => set(c, { reviewer: e.target.value })}>
                      {reviewersFor(c).map((a) => <option key={a}>{a}</option>)}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">Comments (required to return)
                    <input className={input} value={s.comments} onChange={(e) => set(c, { comments: e.target.value })} placeholder="e.g. Add the method used for DNA extraction" />
                  </label>
                </div>
                {err[c.id] && <div role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{err[c.id]}</div>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={() => decide(c, true)} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
                    <CheckCircle2 size={18} /> Approve
                  </button>
                  <button onClick={() => decide(c, false)} className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-800">
                    <Undo2 size={18} /> Return for changes
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-semibold">Recently approved</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-slate-600">No approved reports yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recent.map((c) => (
              <li key={c.id} className="py-2.5 text-sm">
                <div className="font-semibold">{c.code} · {c.exam}</div>
                <div className="text-slate-600">Approved by {c.lab.report.approvedBy} on {c.lab.report.approvedOn} · {c.stage === 'Released' ? 'Released' : 'Not yet released'}</div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}