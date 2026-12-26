import { Link } from 'react-router-dom'
import { Briefcase, CalendarDays, Gavel, HelpCircle, ChevronRight, CheckCircle2, FlaskConical, Inbox, Clock, ShieldAlert } from 'lucide-react'
import StatTile from '../../components/StatTile'
import { useAuth } from '../../context/AuthContext'
import { useCaseFile } from '../../context/CaseFileContext'
import { daysUntil } from '../../utils/dates'

// The judge's start page: today's cause list, new allocations and what needs a decision.
export default function JudgeDashboard() {
  const { user } = useAuth()
  const cf = useCaseFile()
  const cases = cf.judgeCases()
  const active = cases.filter((c) => ['Registered', 'Hearing'].includes(c.stage))
  const today = active.filter((c) => c.nextHearing && daysUntil(c.nextHearing) === 0)
  const week = active.filter((c) => c.nextHearing && daysUntil(c.nextHearing) >= 0 && daysUntil(c.nextHearing) <= 7)
  const pendingReview = cf.submissions.filter((s) => cases.some((c) => c.id === s.caseId) && ['Submitted', 'Resubmitted'].includes(s.status))

  const referrals = cf.requests.filter((r) => r.source === 'police' && cases.some((c) => c.id === r.caseId) && daysUntil(r.date.slice(0, 10)) >= -7)

  const mineCase = (x) => cases.some((c) => c.id === x.caseId)
  const apps = (cf.applications || []).filter((a) => a.status === 'Pending' && mineCase(a))
  const exts = (cf.extensions || []).filter((x) => x.status === 'Pending' && mineCase(x))
  const invReports = (cf.investigations || []).filter((x) => x.status === 'Report submitted' && mineCase(x))
  const todo = [
    ...apps.map((a) => ({ icon: Inbox, title: `Application for ${a.kind.toLowerCase()}: ${cf.caseById(a.caseId)?.title}`, sub: `${a.from.name} (counsel)`, to: `/judge/assigned/${a.caseId}` })),
    ...exts.map((x) => ({ icon: Clock, title: `More time asked for ${x.targetId}: ${cf.caseById(x.caseId)?.title}`, sub: `${x.from.name} · ${x.reason}`, to: `/judge/assigned/${x.caseId}` })),
    ...invReports.map((x) => ({ icon: ShieldAlert, title: `Investigation report to review: ${cf.caseById(x.caseId)?.title}`, sub: x.instruction, to: `/judge/assigned/${x.caseId}` })),
    ...cf.asksAwaitingJudge().map((a) => ({ icon: FlaskConical, title: `Forensic request to approve: ${cf.caseById(a.caseId)?.title}`, sub: `${a.exam} · asked by ${a.from.name}`, to: `/judge/assigned/${a.caseId}` })),
    ...referrals.map((r) => ({ icon: FlaskConical, title: `Forensic referral notice: ${cf.caseById(r.caseId)?.title}`, sub: `Police sent ${r.evidence.map((e) => e.code).join(', ')} for ${r.exam.toLowerCase()}`, to: `/judge/assigned/${r.caseId}` })),
    ...cases.filter((c) => c.stage === 'Registered' && !c.nextHearing).map((c) => ({ icon: CalendarDays, title: `Fix the first hearing: ${c.title}`, sub: 'Newly allocated to you', to: `/judge/assigned/${c.id}` })),
    ...active.filter((c) => c.nextHearing && daysUntil(c.nextHearing) < 0).map((c) => ({ icon: CalendarDays, title: `Hearing date passed, not recorded: ${c.title}`, sub: 'Record what happened or fix a new date', to: `/judge/assigned/${c.id}` })),
    ...week.map((c) => ({ icon: CalendarDays, title: `${daysUntil(c.nextHearing) === 0 ? 'Today' : daysUntil(c.nextHearing) === 1 ? 'Tomorrow' : `In ${daysUntil(c.nextHearing)} days`}: ${c.title}`, sub: c.court, to: `/judge/assigned/${c.id}` })),
    ...pendingReview.map((s) => ({ icon: HelpCircle, title: `New ${s.kind.toLowerCase()} to review`, sub: `${s.title} · ${cf.caseById(s.caseId)?.title}`, to: `/judge/assigned/${s.caseId}` })),
  ]

  const stats = [
    { label: 'Active cases', n: active.length, icon: Briefcase, to: '/judge/assigned?filter=In%20hearing' },
    { label: 'Hearings today', n: today.length, icon: CalendarDays, to: '/judge/calendar' },
    { label: 'Next 7 days', n: week.length, icon: CalendarDays, to: '/judge/calendar' },
    { label: 'Decided', n: cases.filter((c) => ['Judgment', 'Closed'].includes(c.stage)).length, icon: Gavel, to: '/judge/assigned?filter=Decided' },
  ]

  return (
    <div>
      <section className="mb-5 rounded-2xl bg-[#13203A] p-5 text-[#F5EFE3] md:p-6">
        <h1 className="font-serif text-2xl text-[#F5EFE3]">{new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'}, {user.name}</h1>
        <p className="mt-1 text-sm text-[#B8C2D3]">{today.length ? `${today.length} hearing${today.length > 1 ? 's' : ''} on today’s cause list.` : 'No hearings listed for today.'}</p>
      </section>
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => <StatTile key={s.label} {...s} />)}
      </div>
      <h2 className="mb-2 font-semibold">Needs your attention</h2>
      {todo.length === 0 ? (
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600"><CheckCircle2 size={18} className="text-emerald-700" />Nothing waiting.</div>
      ) : (
        <ul className="grid gap-2 lg:grid-cols-2">
          {todo.map((x) => (
            <li key={x.title}>
              <Link to={x.to} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 hover:border-[#C9A45C]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4E9CF] text-[#9C7A33]"><x.icon size={18} /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{x.title}</span><span className="block truncate text-xs text-slate-600">{x.sub}</span></span>
                <ChevronRight size={16} className="shrink-0 text-[#9C7A33] rtl:rotate-180" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
