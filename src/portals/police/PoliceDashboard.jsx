import { Link } from 'react-router-dom'
import { Briefcase, FilePen, Hourglass, MessageSquare, CalendarDays, FolderOpen, ShieldAlert } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import WorkDashboard from '../../components/WorkDashboard'
import { daysUntil, niceDate } from '../../utils/dates'

// The officer's start page: only work assigned to this officer, no station-wide data.
export default function PoliceDashboard() {
  const { user, myCases, submissions, clarifications, caseById, myInvestigations, requests } = useCaseFile()
  const cases = myCases()
  const ids = cases.map((c) => c.id)
  const mine = submissions.filter((s) => ids.includes(s.caseId) && s.by.email === user?.email)
  const openQ = clarifications.filter((c) => c.targetRole === 'police' && ids.includes(c.caseId) && c.status === 'Open')
  const pageFor = (s) => (s.kind === 'Witness statement' ? '/police/statements' : '/police/reports')

  const orders = myInvestigations().filter((x) => x.status === 'Ordered' || x.status === 'More asked')
  const todo = [
    ...orders.map((x) => {
      const d = daysUntil(x.due)
      return { key: x.id, icon: ShieldAlert, title: `${x.status === 'More asked' ? 'The court asks for more' : 'Court-ordered investigation'}: ${caseById(x.caseId)?.title}`, sub: `${d < 0 ? 'Overdue' : d === 0 ? 'Due today' : `Due in ${d} day${d === 1 ? '' : 's'}`} · ${x.instruction}`, to: `/police/cases/${encodeURIComponent(x.caseId)}`, act: 'Open' }
    }),
    ...requests.filter((r) => r.status === 'Awaiting police' && ids.includes(r.caseId)).map((r) => ({ key: `lab-${r.id}`, icon: FolderOpen, title: `Court order: send evidence to the lab: ${caseById(r.caseId)?.title}`, sub: `${r.id} · ${r.evidence.map((e) => e.code).join(', ')}`, to: `/police/cases/${encodeURIComponent(r.caseId)}`, act: 'Open' })),
    ...openQ.map((q) => ({ key: q.id, icon: MessageSquare, title: `The court asked: ${caseById(q.caseId)?.title}`, sub: q.question, to: '/police/clarifications', act: 'Reply' })),
    ...mine.filter((s) => s.status === 'Draft').map((s) => ({ key: s.id, icon: FilePen, title: `Finish the draft: ${s.title}`, sub: `${s.kind} · ${s.caseId}`, to: pageFor(s), act: 'Finish' })),
    ...cases.filter((c) => !mine.some((s) => s.caseId === c.id)).map((c) => ({ key: c.id, icon: Briefcase, title: `Start work: ${c.title}`, sub: c.instructions, to: `/police/cases/${encodeURIComponent(c.id)}`, act: 'Open' })),
    ...cases.flatMap((c) => (c.docs || []).filter((d) => d.police).map((d) => ({ c, d })))
      .filter(({ d }) => daysUntil(d.at.slice(0, 10)) >= -2)
      .map(({ c, d }) => ({ key: d.id, icon: FolderOpen, title: `New document from counsel: ${d.name}`, sub: c.title, to: `/police/cases/${encodeURIComponent(c.id)}`, act: 'View' })),
  ]

  const hearings = cases.filter((c) => c.nextHearing && daysUntil(c.nextHearing) >= 0).sort((a, b) => a.nextHearing.localeCompare(b.nextHearing))

  const stats = [
    { label: 'Assigned cases', n: cases.length, icon: Briefcase, tone: 'bg-[#F4E9CF] text-[#9C7A33]', to: '/police/cases' },
    { label: 'Drafts to finish', n: mine.filter((s) => s.status === 'Draft').length, icon: FilePen, tone: 'bg-emerald-50 text-emerald-800', to: '/police/reports' },
    { label: 'Awaiting court review', n: mine.filter((s) => ['Submitted', 'Resubmitted', 'Under Review'].includes(s.status)).length, icon: Hourglass, tone: 'bg-indigo-50 text-indigo-800', to: '/police/reports' },
    { label: 'Open clarifications', n: openQ.length, icon: MessageSquare, tone: 'bg-red-50 text-red-700', to: '/police/clarifications' },
  ]

  const side = (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="mb-2 font-semibold">Upcoming hearings in your cases</h2>
      {hearings.length === 0 ? <p className="text-sm text-slate-600">No hearings fixed.</p> : (
        <ul className="divide-y divide-slate-100">
          {hearings.map((c) => (
            <li key={c.id}>
              <Link to={`/police/cases/${encodeURIComponent(c.id)}`} className="flex items-center gap-3 py-3 hover:bg-[#FBF6EA]">
                <CalendarDays size={16} className="shrink-0 text-[#9C7A33]" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{c.title}</span>
                  <span className="block truncate text-xs text-slate-600">{c.court}</span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-[#9C7A33]">{niceDate(c.nextHearing)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )

  return <WorkDashboard name={user?.name} stats={stats} todo={todo} side={side} note="You see only cases assigned to you. Every view and submission is recorded in the audit log." />
}
