import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Gavel, ShieldAlert } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import { Badge, Empty, PageHeader, fmtDate } from '../casefile/ui'
import { daysUntil } from '../../utils/dates'

// Requests split by where they came from: the court (orders and court-approved requests)
// and the police (referrals made during investigation). Open requests first in each part.
const PARTS = [
  { key: 'court', label: 'From the court', hint: 'Court orders and requests the judge approved.', icon: Gavel },
  { key: 'police', label: 'From the police', hint: 'Evidence the police sent during investigation. The judge is told about each one.', icon: ShieldAlert },
]

export default function AssignedRequests() {
  const { myRequests, caseById } = useCaseFile()
  const reqs = myRequests()
  const [part, setPart] = useState('court')
  const [done, setDone] = useState(false)
  const of = (k) => reqs.filter((r) => (r.source === 'police' ? 'police' : 'court') === k)
  const P = PARTS.find((x) => x.key === part)
  const list = of(part).filter((r) => (r.status === 'Completed') === done).sort((a, b) => (a.due || '').localeCompare(b.due || ''))

  return (
    <div className="max-w-5xl">
      <PageHeader title="Assigned Requests" sub="Examination requests assigned to you, split by who sent them." />
      <div className="mb-2 flex flex-wrap gap-2" role="tablist">
        {PARTS.map((x) => (
          <button key={x.key} role="tab" aria-selected={part === x.key} onClick={() => setPart(x.key)}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-sm ${part === x.key ? 'border-[#0E1A2B] bg-[#0E1A2B] font-semibold text-[#E3C98F]' : 'border-slate-300 bg-white text-slate-700'}`}>
            <x.icon size={15} />{`${x.label} (${of(x.key).filter((r) => r.status !== 'Completed').length})`}
          </button>
        ))}
        <label className="ms-auto flex min-h-[40px] items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} className="h-5 w-5 accent-[#0E1A2B]" />Show completed
        </label>
      </div>
      <p className="mb-4 text-sm text-slate-600">{P.hint}</p>

      {list.length === 0 ? <Empty>{done ? 'No completed requests here.' : 'No open requests here.'}</Empty> : (
        <ul className="space-y-3">
          {list.map((r) => {
            const d = r.due ? daysUntil(r.due) : null
            return (
              <li key={r.id}>
                <Link to={`/forensic/requests/${r.id}`} className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-teal-700">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold">{r.id} · {r.exam}</div>
                      <div className="text-sm text-slate-600">{r.caseId} · {caseById(r.caseId)?.title}</div>
                    </div>
                    <Badge status={r.status} />
                  </div>
                  <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                    <div><dt className="text-slate-500">Came from</dt><dd>{r.source === 'police' ? `Police referral by ${r.requestedBy.name}` : r.requestedBy.role === 'judge' ? 'Court order' : `Court-approved, asked by ${r.requestedBy.name}`}</dd></div>
                    <div><dt className="text-slate-500">Authority</dt><dd>{r.authority}</dd></div>
                    <div><dt className="text-slate-500">Due</dt><dd className={d !== null && d < 0 && r.status !== 'Completed' ? 'font-semibold text-red-700' : ''}>{fmtDate(r.due)}{d !== null && r.status !== 'Completed' ? (d < 0 ? ' · overdue' : d <= 3 ? ` · in ${d} day${d === 1 ? '' : 's'}` : '') : ''}</dd></div>
                  </dl>
                  {r.status === 'Awaiting police' && <p className="mt-2 text-xs text-amber-800">The police are collecting the items under the court order. Nothing to receive yet.</p>}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
