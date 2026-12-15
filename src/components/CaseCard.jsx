import { Link } from 'react-router-dom'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useSaved } from '../context/SavedContext'

export default function CaseCard({ c }) {
  const { user } = useAuth()
  const { isSaved, toggle } = useSaved()
  const pct = Math.round(c.score * 100)
  const ur = c.language === 'UR' ? 'urdu' : ''
  const saved = isSaved(c.id)
  return (
    <div className="flex gap-5 rounded-lg border border-slate-200 bg-white p-5">
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/${user.role}/research/${c.id}`} className={`text-lg font-semibold hover:underline ${ur}`}>
            {c.title}
          </Link>
          <button
            aria-label={saved ? 'Remove from saved' : 'Save judgment'}
            aria-pressed={saved}
            onClick={() => toggle(c.id)}
            className={`-m-1 shrink-0 rounded-lg p-2 hover:bg-slate-100 ${saved ? 'text-teal-700' : 'text-slate-500'}`}
          >
            {saved ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
          </button>
        </div>
        <div className="mb-2 mt-1 text-sm text-slate-600">
          {c.court} · {c.citation} · {c.year} · {c.language}
        </div>
        <p className={`text-sm text-slate-800 ${ur}`}>{c.passage}</p>
      </div>
      <div className="w-24 shrink-0 text-center">
        <div className="text-2xl font-bold text-teal-800">{pct}%</div>
        <div className="mt-1 h-1.5 rounded bg-slate-200">
          <div className="h-1.5 rounded bg-teal-700" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-1 text-xs text-slate-600">similarity</div>
      </div>
    </div>
  )
}