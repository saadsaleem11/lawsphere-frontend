import { Link } from 'react-router-dom'
import { Search, Briefcase, MessageSquare, CalendarDays } from 'lucide-react'
import { STAGES, stageIndex } from '../../data/stages'
import { useClientData } from './useClientData'

const today = new Date().toISOString().slice(0, 10)

const statusStyle = {
  'In progress': 'bg-teal-50 text-teal-800',
  'Awaiting hearing': 'bg-amber-50 text-amber-800',
  Closed: 'bg-slate-100 text-slate-700',
}

const actions = [
  { to: '/client/lawyers', label: 'Find a lawyer', icon: Search, primary: true },
  { to: '/client/cases', label: 'My cases', icon: Briefcase },
  { to: '/client/messages', label: 'Messages', icon: MessageSquare },
]

export default function ClientDashboard() {
  const { user, myCases, myRequests } = useClientData()

  const active = myCases.filter((c) => c.status !== 'Closed')
  const upcoming = myCases
    .filter((c) => c.nextHearing && c.nextHearing >= today)
    .sort((a, b) => a.nextHearing.localeCompare(b.nextHearing))
  const pending = myRequests.filter((r) => r.status === 'Pending').length
  const next = upcoming[0]

  const stats = [
    { label: 'Active cases', value: active.length },
    { label: 'Upcoming hearings', value: upcoming.length },
    { label: 'Pending requests', value: pending },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
        <p className="text-sm text-slate-600">Track your cases and stay in touch with your lawyer.</p>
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

      <div className="grid grid-cols-3 gap-3 lg:gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 lg:p-5">
            <div className="text-3xl font-bold text-teal-700">{s.value}</div>
            <div className="mt-1 text-sm text-slate-600">{s.label}</div>
          </div>
        ))}
      </div>

      {myCases.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Briefcase size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No cases yet</p>
          <p className="mb-4 text-sm text-slate-600">
            {pending > 0
              ? 'Your hire request is waiting for a lawyer to respond. Your case will appear here once it is accepted.'
              : 'Hire a lawyer and your case will appear here, with its progress.'}
          </p>
          <Link to="/client/lawyers" className="inline-block min-h-[44px] rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white">
            {pending > 0 ? 'View my requests' : 'Find a lawyer'}
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-1">
            <h2 className="mb-3 flex items-center gap-2 font-semibold"><CalendarDays size={18} /> Next hearing</h2>
            {next ? (
              <>
                <div className="text-lg font-bold text-teal-700">{next.nextHearing}</div>
                <div className="font-semibold">{next.title}</div>
                <div className="text-sm text-slate-600">{next.court || 'Court to be confirmed'}</div>
              </>
            ) : (
              <p className="text-sm text-slate-600">No hearing is scheduled yet.</p>
            )}
            <Link to="/client/hearings" className="mt-3 inline-block text-sm font-semibold text-teal-700 hover:underline">All hearings</Link>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Case progress</h2>
              <Link to="/client/cases" className="text-sm font-semibold text-teal-700 hover:underline">View details</Link>
            </div>
            <ul className="divide-y divide-slate-100">
              {myCases.map((c) => {
                const i = stageIndex(c)
                const pct = ((i + 1) / STAGES.length) * 100
                return (
                  <li key={c.id} className="py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate font-semibold">{c.title}</div>
                        <div className="text-sm text-slate-600">Stage {i + 1} of {STAGES.length}: {STAGES[i]}</div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${statusStyle[c.status] || statusStyle.Closed}`}>{c.status}</span>
                    </div>
                    <div
                      className="mt-2 h-2 rounded-full bg-slate-200"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(pct)}
                      aria-label={`Progress for ${c.title}`}
                    >
                      <div className="h-2 rounded-full bg-teal-600" style={{ width: `${pct}%` }} />
                    </div>
                    {c.update && <p className="mt-2 line-clamp-2 text-sm text-slate-700">Latest update: {c.update}</p>}
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      )}
    </div>
  )
}