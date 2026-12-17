import { Link } from 'react-router-dom'
import { CalendarDays, Gavel, Sparkles } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useJudgeData } from '../../context/JudgeDataContext'
import { daysUntil, todayStr } from '../../utils/dates'

const actions = [
  { to: '/judge/calendar', label: 'Court calendar', icon: CalendarDays, primary: true },
  { to: '/judge/orders', label: 'Judgments & orders', icon: Gavel },
  { to: '/judge/ai-assistant', label: 'AI research assistant', icon: Sparkles },
]

function Card({ title, link, to, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">{title}</h2>
        {link && <Link to={to} className="text-sm font-semibold text-teal-700 hover:underline">{link}</Link>}
      </div>
      {children}
    </section>
  )
}

export default function JudgeDashboard() {
  const { user } = useAuth()
  const { cases, orders } = useJudgeData()
  const today = todayStr()

  const live = cases.filter((c) => c.status !== 'Decided')
  const todays = live.filter((c) => c.nextHearing === today)
  const week = live.filter((c) => c.nextHearing && daysUntil(c.nextHearing) >= 0 && daysUntil(c.nextHearing) <= 7)
  const reserved = live.filter((c) => c.status === 'Reserved for judgment')
  const recent = [...orders].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 3)
  const caseOf = (id) => cases.find((c) => c.id === id)

  const stats = [
    { label: 'Assigned cases', value: live.length },
    { label: 'Hearings today', value: todays.length },
    { label: 'Next 7 days', value: week.length },
    { label: 'Awaiting judgment', value: reserved.length },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
        <p className="text-sm text-slate-600">Your court at a glance.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {actions.map(({ to, label, icon: Icon, primary }) => (
          <Link
            key={label}
            to={to}
            className={`flex min-h-[56px] items-center gap-3 rounded-xl border px-4 text-sm font-semibold ${
              primary ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Icon size={20} />
            {label}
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
        <Card title="Today’s cause list" link="Calendar" to="/judge/calendar">
          {todays.length === 0 ? (
            <p className="text-sm text-slate-600">No hearings listed for today.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {todays.map((c) => (
                <li key={c.id} className="py-2.5 text-sm">
                  <Link to={`/judge/assigned/${c.id}`} className="font-semibold hover:underline">{c.title}</Link>
                  <div className="text-slate-600">{c.number} · {c.type}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Awaiting judgment" link="Assigned cases" to="/judge/assigned">
          {reserved.length === 0 ? (
            <p className="text-sm text-slate-600">No reserved judgments.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {reserved.map((c) => (
                <li key={c.id} className="py-2.5 text-sm">
                  <Link to={`/judge/assigned/${c.id}`} className="font-semibold hover:underline">{c.title}</Link>
                  <div className="text-slate-600">{c.number}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent orders" link="View all" to="/judge/orders">
          {recent.length === 0 ? (
            <p className="text-sm text-slate-600">No orders issued yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((o) => (
                <li key={o.id} className="py-2.5 text-sm">
                  <div className="font-semibold">{o.title}</div>
                  <div className="text-slate-600">{o.kind} · {caseOf(o.caseId)?.number} · {o.date}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <p className="text-xs text-slate-600">Sample records for demonstration.</p>
    </div>
  )
}