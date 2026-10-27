import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLawyerData } from '../../context/LawyerDataContext'
import { notifications } from '../../data/lawyerData'

const today = new Date().toISOString().slice(0, 10)

function Section({ title, link, to, children }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">{title}</h2>
        <Link to={to} className="text-sm font-semibold text-teal-800 hover:underline">{link}</Link>
      </div>
      {children}
    </section>
  )
}

export default function LawyerDashboard() {
  const { user } = useAuth()
  const { cases, clients } = useLawyerData()

  const clientName = (id) => clients.find((c) => c.id === id)?.name || 'Unassigned'
  const upcoming = cases
    .filter((c) => c.nextHearing && c.nextHearing >= today)
    .sort((a, b) => a.nextHearing.localeCompare(b.nextHearing))
  const recent = [...cases].sort((a, b) => b.id - a.id).slice(0, 3)

  const stats = [
    { label: 'Active cases', value: cases.filter((c) => c.status !== 'Closed').length },
    { label: 'Clients', value: clients.length },
    { label: 'Upcoming hearings', value: upcoming.length },
    { label: 'Closed cases', value: cases.filter((c) => c.status === 'Closed').length },
  ]

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
      <p className="mb-6 text-slate-600">Legal practice and AI research workspace</p>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="text-3xl font-bold text-teal-800">{s.value}</div>
            <div className="text-sm text-slate-600">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="mb-6 rounded-lg bg-[#0F2A43] p-5 text-white">
        <div className="mb-1 font-semibold">AI Legal Research</div>
        <p className="mb-3 text-sm text-slate-300">Find similar cases, judgments and legal citations.</p>
        <Link to="/lawyer/research" className="inline-block rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold">Start research</Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Upcoming hearings" link="View calendar" to="/lawyer/hearings">
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-600">No upcoming hearings.</p>
          ) : (
            <ul className="space-y-3">
              {upcoming.slice(0, 3).map((c) => (
                <li key={c.id} className="text-sm">
                  <div className="font-semibold">{c.title}</div>
                  <div className="text-slate-600">{c.nextHearing} · {c.court || 'Court not set'}</div>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Recent cases" link="All cases" to="/lawyer/cases">
          {recent.length === 0 ? (
            <p className="text-sm text-slate-600">No cases yet.</p>
          ) : (
            <ul className="space-y-3">
              {recent.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="font-semibold">{c.title}</div>
                    <div className="text-slate-600">{c.type} · {clientName(c.clientId)}</div>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-xs">{c.status}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Notifications" link="See all" to="/lawyer/notifications">
          <ul className="space-y-2 text-sm">
            {notifications.map((n) => <li key={n.id}>{n.text}</li>)}
          </ul>
        </Section>
      </div>
      <p className="mt-6 text-xs text-slate-600">Notifications are sample data for demonstration.</p>
    </div>
  )
}