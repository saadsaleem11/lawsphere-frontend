import { useState } from 'react'
import { Share2, Send, Download } from 'lucide-react'
import { useForensicData } from '../../context/ForensicDataContext'
import { downloadReport } from './ForensicReports'

const RECIPIENTS = ['Investigating officer (Police)', 'Court', 'Public Prosecution']

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'

export default function ForensicSharing() {
  const { cases, evOf, firOf, release } = useForensicData()
  const [pick, setPick] = useState({})
  const [msg, setMsg] = useState('')

  const ready = cases.filter((c) => c.lab?.report?.status === 'Approved')
  const log = ready
    .flatMap((c) => (c.lab.releases || []).map((r) => ({ ...r, c })))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

  const remaining = (c) => RECIPIENTS.filter((r) => !(c.lab.releases || []).some((x) => x.to === r))

  function send(c) {
    const to = pick[c.id] || remaining(c)[0]
    if (!to) return
    if (!window.confirm(`Release the approved report for ${c.code} to ${to}?`)) return
    release(c, to)
    setMsg(`${c.code} released to ${to}.${to.includes('Police') ? ' The police can now see the report.' : ''}`)
    setPick({ ...pick, [c.id]: '' })
  }

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Authorized Case Sharing</h1>
        <p className="text-sm text-slate-600">Release approved reports to permitted recipients only. Every release is recorded.</p>
      </div>

      {msg && <div role="status" className="rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {ready.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Share2 size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No approved reports</p>
          <p className="text-sm text-slate-600">A report can be released once it is approved in Report Review &amp; Approval.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {ready.map((c) => {
            const left = remaining(c)
            const sentTo = (c.lab.releases || []).map((r) => r.to)
            return (
              <li key={c.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{c.code} · {c.exam}</div>
                    <div className="text-sm text-slate-600">
                      {firOf(c.firId)?.number} · approved by {c.lab.report.approvedBy} on {c.lab.report.approvedOn}
                    </div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${sentTo.length ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                    {sentTo.length ? `Released to ${sentTo.length}` : 'Not released'}
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-800"><span className="font-semibold">Conclusion:</span> {c.lab.report.conclusion}</p>
                {sentTo.length > 0 && <p className="text-sm text-slate-700"><span className="font-semibold">Released to:</span> {sentTo.join(', ')}</p>}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {left.length > 0 ? (
                    <>
                      <select aria-label="Recipient" className={field} value={pick[c.id] || left[0]} onChange={(e) => setPick({ ...pick, [c.id]: e.target.value })}>
                        {left.map((r) => <option key={r}>{r}</option>)}
                      </select>
                      <button onClick={() => send(c)} className="flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
                        <Send size={16} /> Release report
                      </button>
                    </>
                  ) : (
                    <span className="text-sm text-slate-600">Released to every permitted recipient.</span>
                  )}
                  <button onClick={() => downloadReport(c, evOf, firOf)} className="flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                    <Download size={16} /> Download .txt
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-semibold">Release log</h2>
        {log.length === 0 ? (
          <p className="text-sm text-slate-600">Nothing released yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {log.map((r) => (
              <li key={`${r.c.id}-${r.id}`} className="py-2.5 text-sm">
                <div className="font-semibold">{r.c.code} → {r.to}</div>
                <div className="text-slate-600">{r.date}</div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="text-xs text-slate-600">Only reports approved by a second analyst can be released.</p>
    </div>
  )
}