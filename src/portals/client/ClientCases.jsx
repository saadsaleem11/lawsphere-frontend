import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Briefcase, CalendarDays, Gavel, Hourglass, User, Search, ScrollText, Check, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCaseFile, STAGE_HINT } from '../../context/CaseFileContext'
import { useHire } from '../../context/HireContext'
import CaseTracker, { StageBadge } from '../../components/CaseTracker'
import { fmt, fmtDate } from '../casefile/ui'
import { isOverdue } from '../../utils/dates'

// Lines about individual documents are for the lawyer and the court, not the client.
const forClient = (e) => !/^(Uploaded|Shared|Stopped sharing)/.test(e.text)

// The client follows their case here: progress, hearings, orders and history. No documents.
export default function ClientCases() {
  const { user } = useAuth()
  const cf = useCaseFile()
  const { requests } = useHire()
  const cases = cf.clientCases()
  const waiting = requests.filter((r) => r.client.email.toLowerCase() === user.email.toLowerCase() && r.status === 'Pending')
  const [said, setSaid] = useState(null) // { caseId, text }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Case Progress</h1>
      <p className="mb-5 mt-1 text-sm text-slate-600">Where your case stands, the next hearing and what has happened so far.</p>

      {waiting.map((r) => (
        <div key={r.id} className="mb-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <Hourglass size={18} className="mt-0.5 shrink-0" />
          <span>Waiting for <b>{r.lawyer.name}</b> to accept your request “{r.title}”. Your case appears here once they accept.</span>
        </div>
      ))}

      {cases.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Briefcase size={30} className="mx-auto mb-2 text-slate-400" />
          <p className="font-semibold">No case yet</p>
          <p className="mb-4 text-sm text-slate-600">Find a lawyer and send a request. When they accept, your case appears here.</p>
          <Link to="/client/lawyers" className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white"><Search size={16} />Find a lawyer</Link>
        </div>
      ) : (
        <div className="space-y-5">
          {cases.map((c) => {
            const courtNo = c.links.filter((l) => l.kind === 'Court').map((l) => l.number).join(', ')
            return (
              <article key={c.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-1 flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs text-slate-600">{c.id}{courtNo ? ` · ${courtNo}` : ''} · {c.type}</div>
                    <h2 className="text-lg font-semibold">{c.title}</h2>
                  </div>
                  <StageBadge stage={c.stage} />
                </div>
                <p className="mb-4 text-sm text-slate-600">{STAGE_HINT[c.stage]}</p>
                {c.vakalat?.status === 'Sent' && (
                  <div id={`vakalat-${c.id}`} className="mb-4 rounded-xl border-2 border-[#C9A45C] bg-[#FBF6EA] p-4 text-sm">
                    <div className="mb-1 flex items-center gap-2 font-semibold"><ScrollText size={17} className="text-[#9C7A33]" />Confirm your lawyer (power of attorney)</div>
                    <p className="text-slate-700">{`${c.lawyer?.name} asks you to confirm that they represent you in this case. The court can see your answer.`}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button onClick={() => { cf.answerVakalat(c.id, true); setSaid({ caseId: c.id, text: 'Thank you. You confirmed your lawyer.' }) }} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#0E1A2B] px-4 text-sm font-semibold text-[#E3C98F]"><Check size={16} />Yes, I confirm</button>
                      <button onClick={() => { cf.answerVakalat(c.id, false); setSaid({ caseId: c.id, text: 'You declined. Your lawyer has been told.' }) }} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold"><X size={16} />No</button>
                    </div>
                  </div>
                )}
                {said?.caseId === c.id && c.vakalat?.answeredAt && <p role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{said.text}</p>}
                <CaseTracker c={c} />

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg bg-slate-50 p-3 text-sm"><div className="mb-1 flex items-center gap-1.5 text-slate-500"><User size={14} />Your lawyer</div><div className="font-medium">{c.lawyer?.name || '—'}</div></div>
                  <div className="rounded-lg bg-slate-50 p-3 text-sm"><div className="mb-1 flex items-center gap-1.5 text-slate-500"><CalendarDays size={14} />Next hearing</div><div className="font-medium">{c.nextHearing ? fmtDate(c.nextHearing) : 'Not fixed yet'}</div>{isOverdue(c.nextHearing) && <div className="text-xs font-semibold text-red-700">Date passed, hearing not recorded yet</div>}<div className="text-xs text-slate-500">{c.court}</div></div>
                  <div className="rounded-lg bg-slate-50 p-3 text-sm"><div className="mb-1 flex items-center gap-1.5 text-slate-500"><Gavel size={14} />Judge</div><div className="font-medium">{c.judge?.name || 'Allocated after registration'}</div></div>
                </div>

                {(c.hearingLog || []).length > 0 && (
                  <div className="mt-4">
                    <h3 className="mb-2 text-sm font-semibold">What happened at each hearing</h3>
                    <ul className="space-y-2">
                      {c.hearingLog.map((x) => (
                        <li key={x.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                          <div className="font-medium">{fmtDate(x.date)}</div>
                          <p className="mt-1 text-slate-700">{x.text}</p>
                          {x.nextDate && <div className="mt-1 text-xs text-slate-500">{`Next date: ${fmtDate(x.nextDate)}`}</div>}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(c.orders || []).length > 0 && (
                  <div className="mt-4">
                    <h3 className="mb-2 text-sm font-semibold">Court orders</h3>
                    <ul className="space-y-2">
                      {c.orders.map((o) => (
                        <li key={o.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                          <div className="flex flex-wrap justify-between gap-2"><span className="font-medium">{o.title}</span><span className="text-xs text-slate-500">{o.kind} · {fmtDate(o.at)}</span></div>
                          <p className="mt-1 text-slate-700">{o.text}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-4">
                  <h3 className="mb-2 text-sm font-semibold">What has happened</h3>
                  <ol className="relative space-y-3 border-s-2 border-slate-100 ps-5">
                    {(c.timeline || []).filter(forClient).map((e) => (
                      <li key={e.id} className="relative">
                        <span className="absolute -start-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-[#C9A45C]" />
                        <div className="text-sm">{e.text}</div>
                        <div className="text-xs text-slate-500">{e.who} · {fmt(e.at)}</div>
                      </li>
                    ))}
                  </ol>
                </div>
                <p className="mt-4 text-xs text-slate-500">Case documents are kept by your lawyer and the court. Ask your lawyer if you need a copy.</p>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
