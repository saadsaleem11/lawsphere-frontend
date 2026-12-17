import { Link } from 'react-router-dom'
import { ClipboardList, Briefcase, Package, FlaskConical } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePoliceData } from '../../context/PoliceDataContext'
import { daysUntil } from '../../utils/dates'

const actions = [
  { to: '/police/firs', label: 'Register FIR', icon: ClipboardList, primary: true },
  { to: '/police/investigations', label: 'Create investigation', icon: Briefcase },
  { to: '/police/evidence', label: 'Add evidence', icon: Package },
  { to: '/police/forensic', label: 'Request forensic analysis', icon: FlaskConical },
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

function Empty({ text }) {
  return <p className="text-sm text-slate-600">{text}</p>
}

export default function PoliceDashboard() {
  const { user } = useAuth()
  const { firs, investigations, evidence, requests, firOf } = usePoliceData()

  const active = investigations.filter((i) => i.status !== 'Completed')
  const pendingForensic = requests.filter((r) => r.status !== 'Report ready')
  const stats = [
    { label: 'Total investigations', value: investigations.length },
    { label: 'Active investigations', value: active.length },
    { label: 'Pending forensic requests', value: pendingForensic.length },
    { label: 'Completed investigations', value: investigations.length - active.length },
  ]

  const recentFirs = [...firs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)
  const awaiting = evidence.filter((e) => e.status === 'In custody')
  const deadlines = [...active].sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 4)

  const dueText = (date) => {
    const d = daysUntil(date)
    if (d < 0) return { text: `${-d} day${d === -1 ? '' : 's'} overdue`, cls: 'text-red-700' }
    if (d === 0) return { text: 'Due today', cls: 'text-red-700' }
    return { text: `Due in ${d} day${d === 1 ? '' : 's'}`, cls: d <= 3 ? 'text-amber-700' : 'text-slate-600' }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
        <p className="text-sm text-slate-600">Investigations and pending tasks at a glance.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
        <Card title="Recent FIRs" link="All FIRs" to="/police/firs">
          {recentFirs.length === 0 ? <Empty text="No FIRs registered yet." /> : (
            <ul className="divide-y divide-slate-100">
              {recentFirs.map((f) => (
                <li key={f.id} className="py-2.5 text-sm">
                  <div className="font-semibold">{f.number} · {f.offence}</div>
                  <div className="text-slate-600">{f.sections} · {f.date} · {f.status}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Investigation deadlines" link="Investigations" to="/police/investigations">
          {deadlines.length === 0 ? <Empty text="No open investigations." /> : (
            <ul className="divide-y divide-slate-100">
              {deadlines.map((i) => {
                const due = dueText(i.deadline)
                return (
                  <li key={i.id} className="py-2.5 text-sm">
                    <div className="font-semibold">{i.title}</div>
                    <div className="text-slate-600">
                      {firOf(i.firId)?.number} · {i.officer} · <span className={`font-semibold ${due.cls}`}>{due.text}</span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card title="Evidence awaiting transfer or examination" link="Evidence" to="/police/evidence">
          {awaiting.length === 0 ? <Empty text="All evidence has been sent or returned." /> : (
            <ul className="divide-y divide-slate-100">
              {awaiting.map((e) => (
                <li key={e.id} className="py-2.5 text-sm">
                  <div className="font-semibold">{e.code} · {e.item}</div>
                  <div className="text-slate-600">{firOf(e.firId)?.number} · {e.location}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Pending forensic reports" link="Forensic requests" to="/police/forensic">
          {pendingForensic.length === 0 ? <Empty text="No reports pending." /> : (
            <ul className="divide-y divide-slate-100">
              {pendingForensic.map((r) => (
                <li key={r.id} className="py-2.5 text-sm">
                  <div className="font-semibold">{r.code} · {r.exam}</div>
                  <div className="text-slate-600">{r.lab} · sent {r.sent} · {r.status}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <p className="text-xs text-slate-600">Sample records for demonstration. Police records are shared only with authorized users.</p>
    </div>
  )
}