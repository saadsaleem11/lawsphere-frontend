import { Link } from 'react-router-dom'
import { useCaseFile } from '../../context/CaseFileContext'
import { Badge, Empty, PageHeader, fmtDate } from '../casefile/ui'

export default function AssignedRequests() {
  const { myRequests, caseById } = useCaseFile()
  const reqs = myRequests()
  return (
    <div className="max-w-5xl">
      <PageHeader title="Assigned Requests" sub="Authorized examination requests from the court or from police acting under lawful authority." />
      {reqs.length === 0 ? <Empty>No requests assigned to you.</Empty> : (
        <ul className="space-y-3">
          {reqs.map((r) => (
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
                  <div><dt className="text-slate-500">Requested by</dt><dd>{r.requestedBy.name}</dd></div>
                  <div><dt className="text-slate-500">Authority</dt><dd>{r.authority}</dd></div>
                  <div><dt className="text-slate-500">Came from</dt><dd>{r.source === 'police' ? `Police referral by ${r.requestedBy.name}` : r.requestedBy.role === 'judge' ? 'Court order' : `Court-approved, asked by ${r.requestedBy.name}`}</dd></div>
                  <div><dt className="text-slate-500">Date · due</dt><dd>{fmtDate(r.date)} · {fmtDate(r.due)}</dd></div>
                </dl>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
