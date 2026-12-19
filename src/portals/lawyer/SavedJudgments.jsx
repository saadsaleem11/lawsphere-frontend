import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookmarkCheck } from 'lucide-react'
import { getCasesByIds } from '../../services/api'
import { useSaved } from '../../context/SavedContext'
import Disclaimer from '../../components/Disclaimer'

export default function SavedJudgments() {
  const { ids, toggle } = useSaved()
  const [list, setList] = useState(null)
  const key = ids.join(',')

  useEffect(() => {
    getCasesByIds(ids).then(setList)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Saved Judgments</h1>
      <p className="mb-5 text-sm text-slate-600">Precedents you saved for future research.</p>

      {!list && <div className="h-28 animate-pulse rounded-xl bg-slate-200" />}

      {list && list.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <BookmarkCheck size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No saved judgments yet</p>
          <p className="mb-4 text-sm text-slate-600">Tap the bookmark on any judgment to keep it here.</p>
          <Link to="/lawyer/research?tab=library" className="inline-block rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white">
            Browse the library
          </Link>
        </div>
      )}

      {list && list.length > 0 && (
        <div className="space-y-3">
          {list.map((c) => {
            const ur = c.language === 'UR' ? 'urdu' : ''
            return (
              <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <Link to={`/lawyer/research/${c.id}`} className={`font-semibold hover:underline ${ur}`}>{c.title}</Link>
                  <button onClick={() => toggle(c.id)} className="shrink-0 text-sm font-semibold text-red-700">Remove</button>
                </div>
                <div className="mb-2 mt-1 text-sm text-slate-600">{c.court} · {c.citation} · {c.year}</div>
                <p className={`line-clamp-2 text-sm text-slate-800 ${ur}`}>{c.passage}</p>
              </div>
            )
          })}
        </div>
      )}
      <Disclaimer />
    </div>
  )
}