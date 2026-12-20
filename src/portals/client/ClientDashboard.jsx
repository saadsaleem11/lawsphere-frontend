import { Link } from 'react-router-dom'
import { CalendarDays, Gavel, Hourglass, Briefcase, MessageSquare, ChevronRight, CheckCircle2, ScrollText, ClipboardList } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCaseFile, STAGE_HINT } from '../../context/CaseFileContext'
import { useHire } from '../../context/HireContext'
import CaseTracker, { StageBadge } from '../../components/CaseTracker'
import { daysUntil, niceDate } from '../../utils/dates'

const recent = (iso, days) => daysUntil(String(iso).slice(0, 10)) >= -days

// The client's start page: what is new, and each case in one line.
// The full progress, orders and history of a case are on Case Progress.
export default function ClientDashboard() {
  const { user } = useAuth()
  const cf = useCaseFile()
  const { requests } = useHire()
  const cases = cf.clientCases()
  const waiting = requests.filter((r) => r.client.email.toLowerCase() === user.email.toLowerCase() && r.status === 'Pending')
  const next = cases.filter((c) => c.nextHearing && daysUntil(c.nextHearing) >= 0).sort((a, b) => a.nextHearing.localeCompare(b.nextHearing))[0]

  const todo = []
  cases.forEach((c) => {
    if (c.vakalat?.status === 'Sent') todo.push({ key: `v-${c.id}`, icon: ScrollText, title: `Confirm your lawyer: ${c.lawyer?.name}`, sub: c.title, to: '/client/cases', act: 'Confirm' })
    const h = (c.hearingLog || [])[0]
    if (h && recent(h.at, 7)) todo.push({ key: h.id, icon: ClipboardList, title: `What happened at the hearing on ${niceDate(h.date)}`, sub: h.text, to: '/client/cases', act: 'Read' })
    if (c.nextHearing && daysUntil(c.nextHearing) >= 0 && daysUntil(c.nextHearing) <= 7) {
      const d = daysUntil(c.nextHearing)
      todo.push({ key: `h-${c.id}`, icon: CalendarDays, title: `Hearing ${d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`}: ${c.title}`, sub: c.court, to: '/client/hearings', act: 'See' })
    }
    ;(c.orders || []).filter((o) => recent(o.at, 7)).forEach((o) =>
      todo.push({ key: o.id, icon: Gavel, title: `New ${o.kind === 'Judgment' ? 'judgment' : 'court order'}: ${o.title}`, sub: c.title, to: '/client/cases', act: 'Read' }))
    const last = (c.messages || []).slice(-1)[0]
    if (last && last.from === 'lawyer' && recent(last.at, 7)) todo.push({ key: `m-${c.id}`, icon: MessageSquare, title: `Message from ${last.who}`, sub: last.text, to: '/client/messages', act: 'Reply' })
  })
  waiting.forEach((r) => todo.push({ key: r.id, icon: Hourglass, title: `Waiting for ${r.lawyer.name} to accept`, sub: r.title, to: '/client/lawyers', act: 'View' }))

  return (
    <div>
      <section className="mb-5 rounded-2xl bg-[#13203A] p-5 text-[#F5EFE3] md:p-6">
        <h1 className="font-serif text-2xl text-[#F5EFE3]">{new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'}, {user.name.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-[#B8C2D3]">
          {next ? <>Your next hearing is on <span className="font-semibold text-[#E3C98F]">{niceDate(next.nextHearing)}</span>.</> : cases.length ? 'No hearing is fixed at the moment.' : 'Find a lawyer to get started.'}
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section>
          <h2 className="mb-2 font-semibold">What is new</h2>
          {todo.length === 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600"><CheckCircle2 size={18} className="text-emerald-700" /> Nothing new.</div>
          ) : (
            <ul className="space-y-2">
              {todo.map((x) => (
                <li key={x.key}>
                  <Link to={x.to} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 hover:border-[#C9A45C]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4E9CF] text-[#9C7A33]"><x.icon size={18} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{x.title}</span>
                      {x.sub && <span className="block truncate text-xs text-slate-600">{x.sub}</span>}
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#9C7A33]">{x.act}<ChevronRight size={16} className="rtl:rotate-180" /></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="mb-2 font-semibold">Your cases</h2>
          {cases.length === 0 ? (
            <div className="py-4 text-center text-sm text-slate-600">
              <Briefcase size={28} className="mx-auto mb-2 text-slate-400" />You don’t have a case yet.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {cases.map((c) => (
                <li key={c.id}>
                  <Link to="/client/cases" className="block py-3 hover:bg-[#FBF6EA]">
                    <span className="mb-2 flex items-start justify-between gap-2">
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{c.title}</span>
                        <span className="block truncate text-xs text-slate-600">{STAGE_HINT[c.stage]}</span>
                      </span>
                      <StageBadge stage={c.stage} />
                    </span>
                    <CaseTracker c={c} compact />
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
