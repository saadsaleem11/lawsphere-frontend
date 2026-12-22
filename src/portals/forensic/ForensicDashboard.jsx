import { Link } from 'react-router-dom'
import { Inbox, ArrowLeftRight, Microscope, MessageSquare, AlarmClock, FolderOpen } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import WorkDashboard from '../../components/WorkDashboard'
import { Badge, fmtDate } from '../casefile/ui'
import { daysUntil } from '../../utils/dates'

// The examiner's start page: only authorised requests assigned to this examiner.
export default function ForensicDashboard() {
  const { user, myRequests, caseById, clarifications, sentToLab } = useCaseFile()
  const reqs = myRequests()
  const active = reqs.filter((r) => r.status !== 'Completed')
  const pendingEv = reqs.filter((r) => r.status !== 'Awaiting police' && r.status !== 'Completed').flatMap((r) => r.evidence.filter((e) => !e.received).map((e) => ({ ...e, req: r })))
  const openQ = clarifications.filter((c) => c.targetRole === 'forensic' && reqs.some((r) => r.caseId === c.caseId) && c.status === 'Open')
  const sharedDocs = reqs.flatMap((r) => (caseById(r.caseId)?.docs || []).filter((d) => d.forensic && daysUntil(d.at.slice(0, 10)) >= -2).map((d) => ({ d, r })))

  const todo = [
    ...openQ.map((q) => ({ key: q.id, icon: MessageSquare, title: `The court asked: ${caseById(q.caseId)?.title}`, sub: q.question, to: '/forensic/clarifications', act: 'Reply' })),
    ...pendingEv.map((e) => ({ key: e.code, icon: ArrowLeftRight, title: `Receive evidence: ${e.code} · ${e.item}`, sub: `${e.req.id} · ${e.req.exam}`, to: '/forensic/custody', act: 'Receive' })),
    ...active.filter((r) => r.due && daysUntil(r.due) <= 3).map((r) => {
      const d = daysUntil(r.due)
      return { key: `due-${r.id}`, icon: AlarmClock, title: `${d < 0 ? 'Overdue' : d === 0 ? 'Due today' : `Due in ${d} day${d === 1 ? '' : 's'}`}: ${r.id} · ${r.exam}`, sub: caseById(r.caseId)?.title, to: `/forensic/requests/${r.id}`, act: 'Open' }
    }),
    ...active.flatMap((r) => sentToLab(r.id).filter((x) => x.labShares.some((l) => l.requestId === r.id && daysUntil(l.at.slice(0, 10)) >= -2)).map((x) => ({ key: `${r.id}-${x.id}`, icon: FolderOpen, title: `From the police: ${x.title}`, sub: `${r.id} · ${x.kind}`, to: `/forensic/requests/${r.id}`, act: 'Read' }))),
    ...sharedDocs.map(({ d, r }) => ({ key: d.id, icon: FolderOpen, title: `New document from counsel: ${d.name}`, sub: `${r.id} · ${caseById(r.caseId)?.title}`, to: `/forensic/requests/${r.id}`, act: 'View' })),
  ]

  const stats = [
    { label: 'Active requests', n: active.length, icon: Inbox, tone: 'bg-[#F4E9CF] text-[#9C7A33]', to: '/forensic/requests' },
    { label: 'Evidence awaiting receipt', n: pendingEv.length, icon: ArrowLeftRight, tone: 'bg-indigo-50 text-indigo-800', to: '/forensic/custody' },
    { label: 'In examination', n: reqs.filter((r) => r.status === 'In examination').length, icon: Microscope, tone: 'bg-emerald-50 text-emerald-800', to: '/forensic/findings' },
    { label: 'Open clarifications', n: openQ.length, icon: MessageSquare, tone: 'bg-red-50 text-red-700', to: '/forensic/clarifications' },
  ]

  const side = (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="mb-2 font-semibold">Active requests</h2>
      {active.length === 0 ? <p className="text-sm text-slate-600">No active requests.</p> : (
        <ul className="divide-y divide-slate-100">
          {active.map((r) => (
            <li key={r.id}>
              <Link to={`/forensic/requests/${r.id}`} className="flex items-start justify-between gap-3 py-3 hover:bg-[#FBF6EA]">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{r.id} · {r.exam}</span>
                  <span className="block truncate text-xs text-slate-600">{caseById(r.caseId)?.title} · due {fmtDate(r.due)}</span>
                </span>
                <Badge status={r.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )

  return <WorkDashboard name={user?.name} stats={stats} todo={todo} side={side} note="You see only requests assigned to you. Reports are attached to the linked LawSphere Case ID; you cannot create new cases." />
}
