import { Link } from 'react-router-dom'
import { BadgeCheck, KeyRound, ScrollText, Library, ShieldAlert, AlertCircle, Check } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useAdminData, ROLES } from '../../context/AdminDataContext'
import { allUsers } from '../../data/accounts'
import { cases as library } from '../../data/cases'

const actions = [
  { to: '/admin/verification', label: 'Verify user', icon: BadgeCheck, primary: true },
  { to: '/admin/roles', label: 'Manage roles', icon: KeyRound },
  { to: '/admin/audit', label: 'Review logs', icon: ScrollText },
  { to: '/admin/case-database', label: 'Manage dataset', icon: Library },
]

const roleName = { lawyer: 'Lawyers', client: 'Clients', judge: 'Judges', police: 'Police', forensic: 'Forensic', admin: 'Admins' }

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

export default function AdminDashboard() {
  const { user } = useAuth()
  const { verifications, dataset, alerts, audit, suspended, update } = useAdminData()

  const users = allUsers()
  const pending = verifications.filter((v) => v.status === 'Pending')
  const openAlerts = alerts.filter((a) => !a.resolved)
  const indexed = library.length + dataset.filter((d) => d.status === 'Indexed').length
  const processing = dataset.filter((d) => d.status === 'Queued' || d.status === 'Processing').length
  const failed = dataset.filter((d) => d.status === 'Failed').length

  const stats = [
    { label: 'Registered users', value: users.length },
    { label: 'Pending verifications', value: pending.length },
    { label: 'Judgments indexed', value: indexed },
    { label: 'Open alerts', value: openAlerts.length },
  ]

  function resolve(a) {
    update('alerts', a.id, { resolved: true }, 'Resolved alert', a.text.slice(0, 60))
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
        <p className="text-sm text-slate-600">Platform statistics and administrative alerts.</p>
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
        <Card title="Registered users by portal" link="Users" to="/admin/users">
          <ul className="space-y-2">
            {ROLES.map((r) => {
              const n = users.filter((u) => u.role === r).length
              const pct = users.length ? Math.round((n / users.length) * 100) : 0
              return (
                <li key={r} className="text-sm">
                  <div className="mb-1 flex justify-between">
                    <span>{roleName[r]}</span>
                    <span className="font-semibold">{n}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-teal-600" style={{ width: `${pct}%` }} />
                  </div>
                </li>
              )
            })}
          </ul>
          {suspended.length > 0 && <p className="mt-3 text-sm text-amber-800">{suspended.length} account{suspended.length === 1 ? '' : 's'} suspended.</p>}
        </Card>

        <Card title="Pending verification requests" link="Review" to="/admin/verification">
          {pending.length === 0 ? <p className="text-sm text-slate-600">No requests waiting.</p> : (
            <ul className="divide-y divide-slate-100">
              {pending.map((v) => (
                <li key={v.id} className="py-2.5 text-sm">
                  <div className="font-semibold">{v.name}</div>
                  <div className="capitalize text-slate-600">{v.role} · {v.credential} · submitted {v.submitted}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="System errors and security alerts">
          {openAlerts.length === 0 ? <p className="text-sm text-slate-600">No open alerts.</p> : (
            <ul className="space-y-2">
              {openAlerts.map((a) => (
                <li key={a.id} className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-sm">
                  {a.kind === 'Security' ? <ShieldAlert size={18} className="mt-0.5 shrink-0 text-red-700" /> : <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-700" />}
                  <div className="min-w-0 flex-1">
                    <div>{a.text}</div>
                    <div className="text-xs text-slate-600">{a.kind} · {a.date}</div>
                  </div>
                  <button onClick={() => resolve(a)} className="flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-slate-300 px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50">
                    <Check size={14} /> Resolve
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Case-law dataset" link="AI & dataset" to="/admin/ai-dataset">
          <dl className="grid grid-cols-3 gap-3 text-center text-sm">
            <div className="rounded-lg bg-slate-50 p-3"><dt className="text-slate-600">Indexed</dt><dd className="text-xl font-bold text-teal-700">{indexed}</dd></div>
            <div className="rounded-lg bg-slate-50 p-3"><dt className="text-slate-600">Processing</dt><dd className="text-xl font-bold text-amber-700">{processing}</dd></div>
            <div className="rounded-lg bg-slate-50 p-3"><dt className="text-slate-600">Failed</dt><dd className="text-xl font-bold text-red-700">{failed}</dd></div>
          </dl>
        </Card>

        <Card title="Recent administrative activity" link="Audit logs" to="/admin/audit">
          <ul className="divide-y divide-slate-100">
            {audit.slice(0, 5).map((a) => (
              <li key={a.id} className="py-2.5 text-sm">
                <div><span className="font-semibold">{a.action}</span> · {a.target}</div>
                <div className="text-xs text-slate-600">{a.actor} · {a.date} {a.time}</div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <p className="text-xs text-slate-600">Administrator access to confidential case contents is limited and every action is audited.</p>
    </div>
  )
}