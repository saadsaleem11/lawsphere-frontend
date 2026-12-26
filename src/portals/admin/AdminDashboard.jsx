import { Link } from 'react-router-dom'
import { ShieldAlert, AlertCircle, Check } from 'lucide-react'
import StatTile from '../../components/StatTile'
import { useAuth } from '../../context/AuthContext'
import { useAdminData, ROLES } from '../../context/AdminDataContext'
import { allUsers } from '../../data/accounts'
import { cases as library } from '../../data/cases'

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
    { label: 'Registered users', value: users.length, to: '/admin/users' },
    { label: 'Pending verifications', value: pending.length, to: '/admin/verification' },
    { label: 'Judgments indexed', value: indexed, to: '/admin/case-database' },
    { label: 'Open alerts', value: openAlerts.length, to: '#admin-alerts' },
  ]

  function resolve(a) {
    update('alerts', a.id, { resolved: true }, 'Resolved alert', a.text.slice(0, 60))
  }

  return (
    <div className="space-y-5">
      <section className="mb-5 rounded-2xl bg-[#13203A] p-5 text-[#F5EFE3] md:p-6">
        <h1 className="font-serif text-2xl text-[#F5EFE3]">{new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'}, {user.name}</h1>
        <p className="mt-1 text-sm text-[#B8C2D3]">Platform statistics and administrative alerts.</p>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map((s) => <StatTile key={s.label} n={s.value} label={s.label} to={s.to} />)}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Registered users by portal">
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

        <Card title="Pending verification requests">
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

        <div id="admin-alerts" className="scroll-mt-24"><Card title="System errors and security alerts">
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
        </Card></div>

        <Card title="Case-law dataset">
          <dl className="grid grid-cols-1 gap-3 text-center text-sm sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-3"><dt className="whitespace-nowrap text-slate-600">Indexed</dt><dd className="text-xl font-bold text-teal-700">{indexed}</dd></div>
            <div className="rounded-lg bg-slate-50 p-3"><dt className="whitespace-nowrap text-slate-600">Processing</dt><dd className="text-xl font-bold text-amber-700">{processing}</dd></div>
            <div className="rounded-lg bg-slate-50 p-3"><dt className="whitespace-nowrap text-slate-600">Failed</dt><dd className="text-xl font-bold text-red-700">{failed}</dd></div>
          </dl>
        </Card>

        <Card title="Recent administrative activity">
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