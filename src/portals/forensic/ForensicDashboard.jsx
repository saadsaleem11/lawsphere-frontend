import { Link } from 'react-router-dom'
import { Inbox, ClipboardList, Microscope, FileText } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useForensicData } from '../../context/ForensicDataContext'
import { daysUntil } from '../../utils/dates'

const actions = [
  { to: '/forensic/requests', label: 'Review request', icon: Inbox, primary: true },
  { to: '/forensic/register', label: 'Register evidence', icon: ClipboardList },
  { to: '/forensic/examinations', label: 'Update examination', icon: Microscope },
  { to: '/forensic/reports', label: 'Prepare report', icon: FileText },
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

const Empty = ({ text }) => <p className="text-sm text-slate-600">{text}</p>

function dueText(date) {
  const d = daysUntil(date)
  if (d < 0) return { text: `${-d} day${d === -1 ? '' : 's'} overdue`, cls: 'text-red-700' }
  if (d === 0) return { text: 'Due today', cls: 'text-red-700' }
  return { text: `Due in ${d} day${d === 1 ? '' : 's'}`, cls: d <= 3 ? 'text-amber-700' : 'text-slate-600' }
}

export default function ForensicDashboard() {
  const { user } = useAuth()
  const { cases, evOf, activity } = useForensicData()

  const fresh = cases.filter((c) => c.stage === 'New')
  const examining = cases.filter((c) => c.stage === 'Examination')
  const reporting = cases.filter((c) => c.stage === 'Reporting')
  const done = cases.filter((c) => c.stage === 'Approved' || c.stage === 'Released')

  const stats = [
    { label: 'New examination requests', value: fresh.length },
    { label: 'Cases under examination', value: examining.length },
    { label: 'Pending reports', value: reporting.length },
    { label: 'Completed reports', value: done.length },
  ]

  const awaiting = fresh.flatMap((c) => c.evidenceIds.map((id) => ({ c, ev: evOf(id) }))).filter((x) => x.ev)
  const deadlines = [...examining].sort((a, b) => (a.lab.due || '').localeCompare(b.lab.due || ''))

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
        <p className="text-sm text-slate-600">Laboratory workload and pending tasks.</p>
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
        <Card title="Evidence awaiting receipt" link="Requests" to="/forensic/requests">
          {awaiting.length === 0 ? <Empty text="No evidence waiting to be received." /> : (
            <ul className="divide-y divide-slate-100">
              {awaiting.map(({ c, ev }) => (
                <li key={`${c.id}-${ev.id}`} className="py-2.5 text-sm">
                  <div className="font-semibold">{ev.code} · {ev.item}</div>
                  <div className="text-slate-600">{c.code} · {c.exam}{c.priority === 'Urgent' && <span className="font-semibold text-red-700"> · Urgent</span>}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Assigned analysts and deadlines" link="Examinations" to="/forensic/examinations">
          {deadlines.length === 0 ? <Empty text="No examinations in progress." /> : (
            <ul className="divide-y divide-slate-100">
              {deadlines.map((c) => {
                const due = dueText(c.lab.due)
                return (
                  <li key={c.id} className="py-2.5 text-sm">
                    <div className="font-semibold">{c.code} · {c.exam}</div>
                    <div className="text-slate-600">
                      {c.lab.analyst || 'Not assigned'} · {c.lab.examStatus} · <span className={`font-semibold ${due.cls}`}>{due.text}</span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card title="Report status" link="Reports" to="/forensic/reports">
          {reporting.length + done.length === 0 ? <Empty text="No reports yet." /> : (
            <ul className="divide-y divide-slate-100">
              {[...reporting, ...done].map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{c.code} · {c.exam}</div>
                    <div className="text-slate-600">{c.lab?.analyst || '—'}</div>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                    {c.stage === 'Reporting' ? c.lab.report.status : c.stage}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent activity">
          {activity.length === 0 ? <Empty text="No activity yet." /> : (
            <ul className="divide-y divide-slate-100">
              {activity.slice(0, 5).map((a) => (
                <li key={a.id} className="py-2.5 text-sm">
                  <div>{a.text}</div>
                  <div className="text-xs text-slate-600">{a.date}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <p className="text-xs text-slate-600">Sample records for demonstration. Reports are released only to authorized recipients.</p>
    </div>
  )
}