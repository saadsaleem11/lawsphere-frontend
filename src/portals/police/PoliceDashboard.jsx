import { Link } from 'react-router-dom'
import { Briefcase, FileText, ClipboardList, MessageSquare } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import { Badge, Card, Empty, fmt } from '../casefile/ui'

const actions = [
  { to: '/police/cases', label: 'Assigned cases', icon: Briefcase, primary: true },
  { to: '/police/statements', label: 'Witness statements', icon: ClipboardList },
  { to: '/police/reports', label: 'Investigation reports', icon: FileText },
  { to: '/police/clarifications', label: 'Clarifications', icon: MessageSquare },
]

// Only work assigned to this officer: no station-wide data.
export default function PoliceDashboard() {
  const { user, myCases, submissions, clarifications, caseById, ref } = useCaseFile()
  const cases = myCases()
  const ids = cases.map((c) => c.id)
  const mine = submissions.filter((s) => ids.includes(s.caseId) && s.by.email === user?.email)
  const openQ = clarifications.filter((c) => c.targetRole === 'police' && ids.includes(c.caseId) && c.status === 'Open')

  const stats = [
    { label: 'Assigned cases', value: cases.length },
    { label: 'Drafts to finish', value: mine.filter((s) => s.status === 'Draft').length },
    { label: 'Awaiting court review', value: mine.filter((s) => ['Submitted', 'Resubmitted', 'Under Review'].includes(s.status)).length },
    { label: 'Open clarifications', value: openQ.length },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
        <p className="text-sm text-slate-600">Your assigned cases and what is waiting on you.</p>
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
        <Card title="Assigned cases" action="All cases" to="/police/cases">
          {cases.length === 0 ? <Empty>No cases assigned.</Empty> : (
            <ul className="divide-y divide-slate-100">
              {cases.map((c) => (
                <li key={c.id} className="py-3">
                  <Link to={`/police/cases/${encodeURIComponent(c.id)}`} className="font-semibold hover:underline">{c.title}</Link>
                  <div className="text-sm text-slate-600">{c.id} · {ref(c, 'FIR')}</div>
                  <p className="mt-1 text-sm text-slate-700">{c.instructions}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Clarifications from the court" action="Reply" to="/police/clarifications">
          {openQ.length === 0 ? <Empty>Nothing waiting.</Empty> : (
            <ul className="space-y-3">
              {openQ.map((q) => (
                <li key={q.id} className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                  <div className="font-semibold">{caseById(q.caseId)?.title}</div>
                  <p className="mt-1">{q.question}</p>
                  <div className="mt-1 text-xs">{q.from.name} · {fmt(q.at)}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent submissions" action="History" to="/police/history">
          {mine.length === 0 ? <Empty>Nothing submitted yet.</Empty> : (
            <ul className="divide-y divide-slate-100">
              {[...mine].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5).map((s) => (
                <li key={s.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="font-semibold">{s.title}</div>
                    <div className="text-sm text-slate-600">{s.kind} · {s.caseId}</div>
                  </div>
                  <Badge status={s.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <p className="text-xs text-slate-600">You see only cases assigned to you. Every view and submission is recorded in the audit log.</p>
    </div>
  )
}
