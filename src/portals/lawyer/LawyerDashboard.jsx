import { Link } from 'react-router-dom'
import { Briefcase, CalendarDays, Inbox, FilePen, Upload, Send, Hourglass, ChevronRight, CheckCircle2, Gavel, ScrollText, FlaskConical, ClipboardList } from 'lucide-react'
import StatTile from '../../components/StatTile'
import { useAuth } from '../../context/AuthContext'
import { useCaseFile } from '../../context/CaseFileContext'
import { useHire } from '../../context/HireContext'
import { daysUntil, niceDate } from '../../utils/dates'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

// The lawyer's start page: what needs doing today, and the hearings coming up.
export default function LawyerDashboard() {
  const { user } = useAuth()
  const cf = useCaseFile()
  const { requests } = useHire()
  const cases = cf.lawyerCases()
  const pending = requests.filter((r) => r.status === 'Pending' && r.lawyer.email.toLowerCase() === user.email.toLowerCase())
  const upcoming = cases.filter((c) => c.nextHearing && daysUntil(c.nextHearing) >= 0).sort((a, b) => a.nextHearing.localeCompare(b.nextHearing))
  const thisWeek = upcoming.filter((c) => daysUntil(c.nextHearing) <= 7).length
  const active = cases.filter((c) => !['Judgment', 'Closed'].includes(c.stage)).length
  const drafts = cases.filter((c) => c.stage === 'Draft').length

  const todo = []
  if (pending.length) todo.push({ icon: Inbox, title: `${pending.length} client request${pending.length > 1 ? 's' : ''} waiting`, sub: 'Accept or decline them', to: '/lawyer/requests', act: 'See' })
  cases.forEach((c) => {
    if (c.stage === 'Draft' && c.docs.length === 0) todo.push({ icon: Upload, title: `Upload documents for ${c.title}`, sub: 'No documents yet', to: `/lawyer/cases/${c.id}?tab=documents`, act: 'Upload' })
    else if (c.stage === 'Draft' && c.client?.email && c.vakalat?.status !== 'Confirmed') { if (c.vakalat?.status === 'Sent') todo.push({ icon: Hourglass, title: `Waiting for the client to confirm the power of attorney: ${c.title}`, sub: 'You can submit to court after they confirm', to: `/lawyer/cases/${c.id}?tab=details`, act: 'View' }) } else if (c.stage === 'Draft') todo.push({ icon: Send, title: `Ready to submit: ${c.title}`, sub: `${c.docs.length} document${c.docs.length > 1 ? 's' : ''} attached`, to: `/lawyer/cases/${c.id}`, act: 'Review' })
    if (c.stage === 'Submitted') todo.push({ icon: Hourglass, title: `Waiting for the court registry: ${c.title}`, sub: 'The admin is checking it', to: `/lawyer/cases/${c.id}?tab=timeline`, act: 'View' })
    if (c.client?.email && (!c.vakalat || c.vakalat.status === 'Declined')) todo.push({ icon: ScrollText, title: `${c.vakalat ? 'Power of Attorney declined' : 'Send the power of attorney'}: ${c.title}`, sub: c.client.name, to: `/lawyer/cases/${c.id}?tab=details`, act: 'Open' })
    cf.applicationsFor(c.id).filter((a) => a.status !== 'Pending' && a.decidedAt && daysUntil(a.decidedAt.slice(0, 10)) >= -3).forEach((a) =>
      todo.push({ icon: Gavel, title: `Application for ${a.kind.toLowerCase()} ${a.status === 'Allowed' ? 'allowed' : 'rejected'}: ${c.title}`, sub: a.note || a.id, to: `/lawyer/cases/${c.id}?tab=applications`, act: 'Read' }))
    cf.asksFor(c.id).filter((a) => a.status === 'Changes asked' && a.from.email === user.email).forEach((a) =>
      todo.push({ icon: FlaskConical, title: `The judge asks for changes: ${a.id}`, sub: a.note || c.title, to: `/lawyer/cases/${c.id}?tab=forensic`, act: 'Fix' }))
    const h = (c.hearingLog || [])[0]
    if (h && daysUntil(h.at.slice(0, 10)) >= -3) todo.push({ icon: ClipboardList, title: `Hearing record added: ${c.title}`, sub: h.text, to: `/lawyer/cases/${c.id}?tab=hearings`, act: 'Read' })
    if (c.nextHearing && daysUntil(c.nextHearing) < 0 && !['Judgment', 'Closed'].includes(c.stage)) todo.push({ icon: CalendarDays, title: `Hearing date passed, not recorded by the court: ${c.title}`, sub: c.court, to: `/lawyer/cases/${c.id}?tab=hearings`, act: 'Open' })
    if (c.nextHearing && daysUntil(c.nextHearing) >= 0 && daysUntil(c.nextHearing) <= 3) {
      const d = daysUntil(c.nextHearing)
      todo.push({ icon: CalendarDays, title: `Hearing ${d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`}: ${c.title}`, sub: c.court, to: `/lawyer/cases/${c.id}?tab=hearings`, act: 'Open' })
    }
  })

  const stats = [
    { label: 'Active cases', n: active, icon: Briefcase, tone: 'bg-[#F4E9CF] text-[#9C7A33]', to: '/lawyer/cases?filter=Active' },
    { label: 'Hearings this week', n: thisWeek, icon: CalendarDays, tone: 'bg-indigo-50 text-indigo-800', to: '/lawyer/hearings' },
    { label: 'Client requests', n: pending.length, icon: Inbox, tone: 'bg-red-50 text-red-700', to: '/lawyer/requests' },
    { label: 'Drafts', n: drafts, icon: FilePen, tone: 'bg-emerald-50 text-emerald-800', to: '/lawyer/cases?filter=Drafts' },
  ]

  return (
    <div>
      <section className="mb-5 flex items-center gap-4 rounded-2xl bg-[#13203A] p-5 text-[#F5EFE3] md:p-6">
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-2xl text-[#F5EFE3]">{greeting()}, {user.name.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-[#B8C2D3]">
            {todo.length ? <span className="font-semibold text-[#E3C98F]">{todo.length > 1 ? `${todo.length} things need your attention.` : '1 thing needs your attention.'}</span> : 'You are all caught up.'}
          </p>
        </div>
        <div className="hidden text-end sm:block">
          <div className="font-serif text-3xl text-[#E3C98F]">{new Date().getDate()}</div>
          <div className="text-xs text-[#B8C2D3]">{new Date().toLocaleDateString('en-GB', { weekday: 'short' })} · {new Date().toLocaleDateString('en-GB', { month: 'long' })}</div>
        </div>
      </section>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => <StatTile key={s.label} {...s} />)}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section>
          <h2 className="mb-2 font-semibold">Needs your attention</h2>
          {todo.length === 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600"><CheckCircle2 size={18} className="text-emerald-700" /> Nothing waiting. Well done.</div>
          ) : (
            <ul className="space-y-2">
              {todo.map((x) => (
                <li key={x.title}>
                  <Link to={x.to} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 hover:border-[#C9A45C]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4E9CF] text-[#9C7A33]"><x.icon size={18} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{x.title}</span>
                      <span className="block truncate text-xs text-slate-600">{x.sub}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#9C7A33]">{x.act}<ChevronRight size={16} className="rtl:rotate-180" /></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-2 font-semibold">Upcoming hearings</h2>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-600">No hearings fixed yet. The judge fixes dates after a case is registered.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcoming.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <Link to={`/lawyer/cases/${c.id}?tab=hearings`} className="flex items-center gap-3 py-3">
                    <span className="w-24 shrink-0 text-sm font-semibold text-[#9C7A33]">{niceDate(c.nextHearing).split(' ').slice(1, 3).join(' ')}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{c.title}</span>
                      <span className="block truncate text-xs text-slate-600">{c.court}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-[#F4E9CF] px-2.5 py-0.5 text-xs text-[#9C7A33]">{daysUntil(c.nextHearing) === 0 ? 'Today' : `in ${daysUntil(c.nextHearing)}d`}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
