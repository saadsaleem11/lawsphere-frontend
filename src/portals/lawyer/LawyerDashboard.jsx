import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { lawyerStats, recentCases, upcomingHearings, notifications } from '../../data/lawyerData'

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
  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
      <p className="mb-6 text-slate-600">Legal practice and AI research workspace</p>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {lawyerStats.map((s) => (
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
          <ul className="space-y-3">
            {upcomingHearings.map((h) => (
              <li key={h.date + h.caseTitle} className="text-sm">
                <div className="font-semibold">{h.caseTitle}</div>
                <div className="text-slate-600">{h.date} · {h.time} · {h.court}</div>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Recent cases" link="All cases" to="/lawyer/cases">
          <ul className="space-y-3">
            {recentCases.map((c) => (
              <li key={c.id} className="flex items-center justify-between text-sm">
                <div>
                  <div className="font-semibold">{c.title}</div>
                  <div className="text-slate-600">{c.id} · {c.type}</div>
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{c.status}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Notifications" link="See all" to="/lawyer/notifications">
          <ul className="space-y-2 text-sm">
            {notifications.map((n) => <li key={n.id}>{n.text}</li>)}
          </ul>
        </Section>
      </div>
      <p className="mt-6 text-xs text-slate-600">Sample data shown for demonstration.</p>
    </div>
  )
}