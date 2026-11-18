import { Link } from 'react-router-dom'
import { Plus, Upload, Sparkles, UserPlus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LanguageContext'
import { useLawyerData } from '../../context/LawyerDataContext'

const today = new Date().toISOString().slice(0, 10)

const statusStyle = {
  'In progress': 'bg-teal-50 text-teal-800',
  'Awaiting hearing': 'bg-amber-50 text-amber-800',
  Closed: 'bg-slate-100 text-slate-700',
}

const actions = [
  { to: '/lawyer/cases', key: 'dash.newCase', icon: Plus, primary: true },
  { to: '/lawyer/upload', key: 'dash.upload', icon: Upload },
  { to: '/lawyer/research', key: 'dash.research', icon: Sparkles },
  { to: '/lawyer/clients', key: 'dash.addClient', icon: UserPlus },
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

export default function LawyerDashboard() {
  const { user } = useAuth()
  const { t, lang } = useLang()
  const { cases, clients } = useLawyerData()

  const todayLabel = new Date().toLocaleDateString(lang === 'ur' ? 'ur-PK' : 'en-GB', {
    weekday: 'short', day: 'numeric', month: 'short',
  })
  const clientName = (id) => clients.find((c) => c.id === id)?.name || t('common.unassigned')
  const courtOf = (c) => c.court || t('common.courtNotSet')

  const todays = cases.filter((c) => c.nextHearing === today)
  const coming = cases
    .filter((c) => c.nextHearing > today)
    .sort((a, b) => a.nextHearing.localeCompare(b.nextHearing))
    .slice(0, 3)
  const recent = [...cases].sort((a, b) => b.id - a.id).slice(0, 3)

  const stats = [
    { label: t('dash.active'), value: cases.filter((c) => c.status !== 'Closed').length },
    { label: t('dash.clients'), value: clients.length },
    { label: t('dash.upcoming'), value: cases.filter((c) => c.nextHearing >= today).length },
    { label: t('dash.closed'), value: cases.filter((c) => c.status === 'Closed').length },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">{t('dash.welcome')} {user.name}</h1>
        <p className="text-sm text-slate-600">{t('dash.sub')}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {actions.map(({ to, key, icon: Icon, primary }) => (
          <Link
            key={key}
            to={to}
            className={`flex min-h-[56px] items-center gap-3 rounded-xl border px-4 text-sm font-semibold ${
              primary ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Icon size={20} />
            {t(key)}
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
        <Card title={t('dash.today')} link={t('dash.calendar')} to="/lawyer/hearings">
          <div className="mb-2 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">{todayLabel}</div>
          {todays.length === 0 ? (
            <p className="py-2 text-sm text-slate-600">{t('dash.noToday')}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {todays.map((c) => (
                <li key={c.id} className="py-2.5 text-sm">
                  <div className="font-semibold">{c.title}</div>
                  <div className="text-slate-600">{courtOf(c)} · {clientName(c.clientId)}</div>
                </li>
              ))}
            </ul>
          )}
          {coming.length > 0 && (
            <div className="mt-3 border-t border-slate-100 pt-3">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-600">{t('dash.comingUp')}</div>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {coming.map((c) => (
                  <li key={c.id}>{c.nextHearing} · {c.title}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        <Card title={t('dash.recent')} link={t('dash.viewAll')} to="/lawyer/cases">
          {recent.length === 0 ? (
            <p className="text-sm text-slate-600">{t('dash.noCases')}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{c.title}</div>
                    <div className="text-slate-600">{t(`type.${c.type}`, c.type)} · {clientName(c.clientId)}</div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${statusStyle[c.status] || statusStyle.Closed}`}>
                    {t(`status.${c.status}`, c.status)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}