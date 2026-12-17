import { useState } from 'react'
import { Megaphone, X } from 'lucide-react'
import { useAdminData } from '../context/AdminDataContext'

const KEY = 'ls_dismissed_notices'

function loadDismissed() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

// Shows active admin announcements meant for this role, until the user closes them.
export default function AnnouncementBanner({ role }) {
  const { announcements } = useAdminData()
  const [dismissed, setDismissed] = useState(loadDismissed)

  if (role === 'admin') return null
  const shown = announcements.filter((a) => a.active && (a.audience === 'All users' || a.audience === role) && !dismissed.includes(a.id))
  if (shown.length === 0) return null

  function close(id) {
    const next = [...dismissed, id]
    setDismissed(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // storage unavailable, the banner returns on the next visit
    }
  }

  return (
    <div className="mb-5 space-y-2">
      {shown.map((a) => (
        <div key={a.id} role="status" className="flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-950">
          <Megaphone size={18} className="mt-0.5 shrink-0 text-teal-700" />
          <div className="min-w-0 flex-1">
            <div className="font-semibold">{a.title}</div>
            <div>{a.body}</div>
          </div>
          <button onClick={() => close(a.id)} aria-label="Close announcement" className="-m-1 shrink-0 rounded-lg p-2 text-teal-800 hover:bg-teal-100">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}