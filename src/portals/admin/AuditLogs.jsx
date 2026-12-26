import { useState } from 'react'
import { ScrollText, Search, Download } from 'lucide-react'
import { useAdminData } from '../../context/AdminDataContext'
import { useCaseFile } from '../../context/CaseFileContext'

const SEVERITIES = ['Info', 'Notice', 'Warning']
const sevStyle = {
  Info: 'bg-slate-100 text-slate-700',
  Notice: 'bg-sky-50 text-sky-800',
  Warning: 'bg-red-50 text-red-800',
}

const field = 'h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm'

export default function AuditLogs() {
  const { audit } = useAdminData()
  const caseFile = useCaseFile()
  const [q, setQ] = useState('')
  const [sev, setSev] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [limit, setLimit] = useState(25)

  const text = q.trim().toLowerCase()
  // Case actions (lawyer, judge, police, forensic, client) are logged in the shared case file.
  const pad = (n) => String(n).padStart(2, '0')
  const caseRows = (caseFile?.audit || []).filter((a) => a.action !== 'Viewed').map((a, i) => {
    const d = new Date(a.at)
    const ok = !Number.isNaN(d.getTime())
    const act = String(a.action || '')
    const severity = /reject|return|declin|refus|remov|stopped|closed/i.test(act) ? 'Warning' : /regist|judgment|order|approv|allow|submitted|shared|power of attorney/i.test(act) ? 'Notice' : 'Info'
    return {
      id: `cf-${a.id}-${i}`,
      date: ok ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : '',
      time: ok ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '',
      actor: a.actor, action: act, target: a.target, severity,
    }
  })
  const all = [...audit, ...caseRows].sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
  const filtered = all
    .filter((a) => !sev || a.severity === sev)
    .filter((a) => !from || a.date >= from)
    .filter((a) => !to || a.date <= to)
    .filter((a) => !text || `${a.actor} ${a.action} ${a.target}`.toLowerCase().includes(text))
  const shown = filtered.slice(0, limit)

  function csv() {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const lines = [['Date', 'Time', 'Actor', 'Action', 'Target', 'Severity'], ...filtered.map((a) => [a.date, a.time, a.actor, a.action, a.target, a.severity])]
    const url = URL.createObjectURL(new Blob([lines.map((l) => l.map(esc).join(',')).join('\n')], { type: 'text/csv' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'Audit-log.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const reset = (fn) => (e) => { fn(e.target.value); setLimit(25) }

  return (
    <div className="max-w-5xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Audit Logs</h1>
          <p className="text-sm text-slate-600">Security-sensitive actions and access events, newest first. Entries cannot be edited or deleted.</p>
        </div>
        <button onClick={csv} disabled={filtered.length === 0} className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 disabled:opacity-50">
          <Download size={16} /> Download CSV
        </button>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative sm:col-span-2 lg:col-span-3">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search the log"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by person, action or target"
            value={q}
            onChange={reset(setQ)}
          />
        </div>
        <select aria-label="Severity" className={field} value={sev} onChange={reset(setSev)}>
          <option value="">All severities</option>
          {SEVERITIES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-2">
          <input type="date" aria-label="From date" className={`${field} min-w-0 flex-1`} value={from} onChange={reset(setFrom)} />
          <input type="date" aria-label="To date" className={`${field} min-w-0 flex-1`} value={to} onChange={reset(setTo)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <ScrollText size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No entries match</p>
          <p className="text-sm text-slate-600">Try different filters.</p>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-600">Showing {shown.length} of {filtered.length} entries</p>

          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  {['When', 'Who', 'Action', 'Target', 'Severity'].map((h) => <th key={h} className="px-4 py-3 text-start font-semibold">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((a) => (
                  <tr key={a.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{a.date} {a.time}</td>
                    <td className="px-4 py-3">{a.actor}</td>
                    <td className="px-4 py-3 font-semibold">{a.action}</td>
                    <td className="px-4 py-3">{a.target}</td>
                    <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs ${sevStyle[a.severity]}`}>{a.severity}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-2 md:hidden">
            {shown.map((a) => (
              <li key={a.id} className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold">{a.action}</span>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${sevStyle[a.severity]}`}>{a.severity}</span>
                </div>
                <div>{a.target}</div>
                <div className="text-xs text-slate-600">{a.actor} · {a.date} {a.time}</div>
              </li>
            ))}
          </ul>

          {filtered.length > shown.length && (
            <button onClick={() => setLimit(limit + 25)} className="mt-4 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50">
              Show more
            </button>
          )}
        </>
      )}
    </div>
  )
}