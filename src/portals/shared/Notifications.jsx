import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCaseFile } from '../../context/CaseFileContext'
import { useHire } from '../../context/HireContext'
import { fmt } from '../casefile/ui'

// One notifications page for every portal. The bell in the top bar shows the latest five.
export default function Notifications() {
  const { user } = useAuth()
  const cf = useCaseFile()
  const { requests } = useHire()
  const navigate = useNavigate()
  const role = user.role

  const hire = role === 'lawyer'
    ? requests.filter((r) => r.status === 'Pending' && r.lawyer.email.toLowerCase() === user.email.toLowerCase())
      .map((r) => ({ id: `hire-${r.id}`, text: `New client request from ${r.client.name}: ${r.title}`, link: 'requests', at: r.createdAt, read: false, hire: true }))
    : []
  const list = [...hire, ...cf.myNotifs()].sort((a, b) => (b.at > a.at ? 1 : -1))
  const unread = list.filter((n) => !n.read).length

  function open(n) {
    if (!n.hire) cf.markNotifRead(n.id)
    navigate(`/${role}/${n.link}`)
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="mt-1 text-sm text-slate-600">{unread ? `${unread} unread` : 'You are all caught up.'}</p>
        </div>
        {unread > 0 && (
          <button onClick={cf.markAllNotifsRead} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <CheckCheck size={16} /> Mark all read
          </button>
        )}
      </div>
      {list.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Bell size={30} className="mx-auto mb-2 text-slate-400" />
          <p className="font-semibold">No notifications yet</p>
          <p className="text-sm text-slate-600">Updates about your cases will appear here.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {list.map((n) => (
            <li key={n.id}>
              <button onClick={() => open(n)} className="flex w-full items-start gap-3 px-4 py-3.5 text-start hover:bg-[#FBF6EA]">
                <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? 'bg-slate-200' : 'bg-[#C9A45C]'}`} />
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm ${n.read ? 'text-slate-700' : 'font-semibold'}`}>{n.text}</span>
                  <span className="block text-xs text-slate-500">{fmt(n.at)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
