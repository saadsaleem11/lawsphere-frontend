import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Inbox, CalendarClock, AlertTriangle, ShieldCheck, Send, CheckCheck, Bell } from 'lucide-react'
import { useForensicData } from '../../context/ForensicDataContext'

const style = {
  request: { icon: Inbox, box: 'bg-amber-50 text-amber-700' },
  due: { icon: CalendarClock, box: 'bg-teal-50 text-teal-700' },
  overdue: { icon: AlertTriangle, box: 'bg-red-50 text-red-700' },
  review: { icon: ShieldCheck, box: 'bg-indigo-50 text-indigo-700' },
  release: { icon: Send, box: 'bg-emerald-50 text-emerald-700' },
}

export default function ForensicNotifications() {
  const { notifications, unread, markRead, markAllRead } = useForensicData()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')

  const items = [...notifications].sort((a, b) => Number(a.read) - Number(b.read))
  const shown = filter === 'unread' ? items.filter((n) => !n.read) : items

  const tab = (key, label) => (
    <button
      type="button"
      aria-pressed={filter === key}
      onClick={() => setFilter(key)}
      className={`min-h-[40px] rounded-lg border px-4 text-sm ${
        filter === key ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="max-w-3xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-sm text-slate-600">New requests and pending lab tasks. {unread} unread.</p>
        </div>
        <button
          onClick={markAllRead}
          disabled={unread === 0}
          className="flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-teal-700 disabled:opacity-50"
        >
          <CheckCheck size={16} /> Mark all as read
        </button>
      </div>

      <div className="mb-4 flex gap-2">
        {tab('all', `All (${items.length})`)}
        {tab('unread', `Unread (${unread})`)}
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Bell size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">{filter === 'unread' ? 'You are all caught up' : 'No notifications yet'}</p>
          <p className="text-sm text-slate-600">New requests, due examinations and reports waiting for approval or release appear here.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {shown.map((n) => {
            const { icon: Icon, box } = style[n.type] || style.due
            return (
              <li key={n.id}>
                <button
                  onClick={() => { markRead(n.id); navigate(n.link) }}
                  className={`flex w-full items-start gap-4 rounded-xl border p-4 text-start ${
                    n.read ? 'border-slate-200 bg-white' : 'border-teal-200 bg-teal-50/40'
                  }`}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${box}`}>
                    <Icon size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="font-semibold">{n.title}</span>
                      {!n.read && <span className="h-2 w-2 rounded-full bg-teal-600" aria-label="Unread" />}
                    </span>
                    <span className="block truncate text-sm text-slate-700">{n.text}</span>
                    <span className="block text-xs text-slate-600">{n.date}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}