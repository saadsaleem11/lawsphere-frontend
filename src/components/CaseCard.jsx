import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function CaseCard({ c }) {
  const { user } = useAuth()
  const pct = Math.round(c.score * 100)
  const ur = c.language === 'UR' ? 'urdu' : ''
  return (
    <div className="flex gap-5 rounded-lg border border-slate-200 bg-white p-5">
      <div className="min-w-0 flex-1">
        <Link to={`/${user.role}/research/${c.id}`} className={`text-lg font-semibold hover:underline ${ur}`}>
          {c.title}
        </Link>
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