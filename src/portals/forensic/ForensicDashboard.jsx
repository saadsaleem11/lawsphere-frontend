import { Link } from 'react-router-dom'
import { Inbox, ArrowLeftRight, Microscope, FileText } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import { Badge, Card, Empty, fmtDate } from '../casefile/ui'
import { daysUntil } from '../../utils/dates'

const actions = [
  { to: '/forensic/requests', label: 'Assigned requests', icon: Inbox, primary: true },
  { to: '/forensic/custody', label: 'Evidence & custody', icon: ArrowLeftRight },
  { to: '/forensic/findings', label: 'Findings', icon: Microscope },
  { to: '/forensic/reports', label: 'Forensic reports', icon: FileText },
]

// Only authorized examination requests assigned to this examiner.
export default function ForensicDashboard() {
  const { user, myRequests, caseById, clarifications } = useCaseFile()
  const reqs = myRequests()
  const active = reqs.filter((r) => r.status !== 'Completed')
  const pendingEv = reqs.flatMap((r) => r.evidence.filter((e) => !e.received).map((e) => ({ ...e, req: r })))
  const openQ = clarifications.filter((c) => c.targetRole === 'forensic' && reqs.some((r) => r.caseId === c.caseId) && c.status === 'Open')

  const stats = [
    { label: 'Active requests', value: active.length },
    { label: 'Evidence awaiting receipt', value: pendingEv.length },
    { label: 'In examination', value: reqs.filter((r) => r.status === 'In examination').length },
    { label: 'Open clarifications', value: openQ.length },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
        <p className="text-sm text-slate-600">Examination requests assigned to you.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {actions.map(({ to, label, icon: Icon, primary }) => (
          <Link key={to} to={to} className={`flex min-h-[56px] items-center gap-3 rounded-xl border px-4 text-sm font-semibold ${primary ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-200 bg-white text-slate-800 hover:border-teal-700'}`}>
            <Icon size={18} />{label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 lg:p-5">
            <div className="text-3xl font-bold text-teal-700">{s.value}</div>
            <div className="mt-1 text-sm text-slate-600">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Active requests" action="All requests" to="/forensic/requests">
          {active.length === 0 ? <Empty>No active requests.</Empty> : (
            <ul className="divide-y divide-slate-100">
              {active.map((r) => {
                const d = daysUntil(r.due)
                return (
                  <li key={r.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <Link to={`/forensic/requests/${r.id}`} className="font-semibold hover:underline">{r.id} · {r.exam}</Link>
                      <div className="text-sm text-slate-600">{caseById(r.caseId)?.title} · due {fmtDate(r.due)}{d >= 0 && d <= 3 ? <span className="font-semibold text-amber-700"> · {d === 0 ? 'today' : `in ${d} day${d === 1 ? '' : 's'}`}</span> : ''}</div>
                    </div>
                    <Badge status={r.status} />
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card title="Evidence awaiting receipt" action="Receive" to="/forensic/custody">
          {pendingEv.length === 0 ? <Empty>All evidence received.</Empty> : (
            <ul className="divide-y divide-slate-100">
              {pendingEv.map((e) => (
                <li key={e.code} className="py-3 text-sm"><div className="font-semibold">{e.code} · {e.item}</div><div className="text-slate-600">{e.req.id} · {e.req.exam}</div></li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <p className="text-xs text-slate-600">You see only requests assigned to you. Reports are attached to the linked LawSphere Case ID; you cannot create new cases.</p>
    </div>
  )
}
