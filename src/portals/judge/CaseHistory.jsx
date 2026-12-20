import { useState } from 'react'
import { Link } from 'react-router-dom'
import { History, Search } from 'lucide-react'
import { useJudgeCases } from './useJudgeCases'
import { niceDate } from '../../utils/dates'

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'

const evStyle = {
  Filed: 'bg-slate-100 text-slate-700',
  Hearing: 'bg-teal-50 text-teal-800',
  Note: 'bg-amber-50 text-amber-800',
  Order: 'bg-indigo-50 text-indigo-800',
  Judgment: 'bg-emerald-50 text-emerald-800',
}

export default function CaseHistory() {
  const { cases } = useJudgeCases()
  const [q, setQ] = useState('')
  const [caseId, setCaseId] = useState('')
  const [type, setType] = useState('')
  const [limit, setLimit] = useState(30)

  // One timeline from the history of every assigned case.
  const all = cases
    .flatMap((c) => c.history.map((h) => ({ ...h, key: `${c.id}-${h.id}`, caseId: c.id, caseNumber: c.number, caseTitle: c.title })))
    .sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)))

  const text = q.trim().toLowerCase()
  const filtered = all
    .filter((h) => !caseId || h.caseId === caseId)
    .filter((h) => !type || h.type === type)
    .filter((h) => !text || `${h.text} ${h.caseNumber} ${h.caseTitle}`.toLowerCase().includes(text))
  const shown = filtered.slice(0, limit)

  // Group the visible events by date, keeping newest dates first.
  const groups = []
  shown.forEach((h) => {
    const last = groups[groups.length - 1]
    if (last && last.date === h.date) last.items.push(h)
    else groups.push({ date: h.date, items: [h] })
  })

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold">Case History</h1>
      <p className="mb-4 text-sm text-slate-600">Every hearing, note, order and judgment across your cases, newest first.</p>

      <div className="mb-5 flex flex-col gap-3">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search the history"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search events, case numbers or titles"
            value={q}
            onChange={(e) => { setQ(e.target.value); setLimit(30) }}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <select aria-label="Case" className={field} value={caseId} onChange={(e) => { setCaseId(e.target.value); setLimit(30) }}>
            <option value="">All cases</option>
            {cases.map((c) => <option key={c.id} value={c.id}>{c.number} · {c.title}</option>)}
          </select>
          <select aria-label="Event type" className={field} value={type} onChange={(e) => { setType(e.target.value); setLimit(30) }}>
            <option value="">All events</option>
            {Object.keys(evStyle).map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <History size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No events match</p>
          <p className="text-sm text-slate-600">Try different filters.</p>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-600">Showing {shown.length} of {filtered.length} events</p>
          <div className="space-y-5">
            {groups.map((g) => (
              <section key={g.date}>
                <h2 className="mb-2 text-sm font-semibold text-slate-700">{niceDate(g.date)}</h2>
                <ol className="space-y-2 border-s-2 border-slate-200 ps-4">
                  {g.items.map((h) => (
                    <li key={h.key} className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs ${evStyle[h.type] || 'bg-slate-100 text-slate-700'}`}>{h.type}</span>
                        <Link to={`/judge/assigned/${h.caseId}`} className="font-semibold text-teal-700 hover:underline">{h.caseNumber}</Link>
                        <span className="truncate text-slate-600">{h.caseTitle}</span>
                      </div>
                      <p className="mt-1.5 text-slate-800">{h.text}</p>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
          {filtered.length > shown.length && (
            <button onClick={() => setLimit(limit + 30)} className="mt-5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50">
              Show more
            </button>
          )}
        </>
      )}
    </div>
  )
}