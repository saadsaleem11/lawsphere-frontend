import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, BookmarkCheck, Search } from 'lucide-react'
import { searchCases } from '../../services/api'
import { useSaved } from '../../context/SavedContext'
import Disclaimer from '../../components/Disclaimer'

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'

export default function CaseLawLibrary() {
  const { isSaved, toggle } = useSaved()
  const [all, setAll] = useState(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [court, setCourt] = useState('')
  const [lang, setLang] = useState('')
  const [year, setYear] = useState('')
  const [sort, setSort] = useState('newest')

  useEffect(() => {
    searchCases({}).then(setAll).catch((e) => setError(e.message))
  }, [])

  const courts = useMemo(() => (all ? [...new Set(all.map((c) => c.court))] : []), [all])
  const years = useMemo(() => (all ? [...new Set(all.map((c) => c.year))].sort((a, b) => b - a) : []), [all])

  const shown = useMemo(() => {
    if (!all) return []
    const text = q.trim().toLowerCase()
    return all
      .filter((c) => !court || c.court === court)
      .filter((c) => !lang || c.language === lang)
      .filter((c) => !year || String(c.year) === year)
      .filter((c) => !text || `${c.title} ${c.citation} ${c.passage}`.toLowerCase().includes(text))
      .sort((a, b) => (sort === 'oldest' ? a.year - b.year : b.year - a.year))
  }, [all, q, court, lang, year, sort])

  return (
    <div>
      <h1 className="text-2xl font-bold">Case Law Library</h1>
      <p className="mb-5 text-sm text-slate-600">Browse available Pakistani judgments. Sample records for demonstration.</p>

      <div className="mb-5 flex flex-col gap-3">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search the library"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by title, citation or text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <select className={field} value={court} onChange={(e) => setCourt(e.target.value)}>
            <option value="">All courts</option>
            {courts.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className={field} value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="">English and Urdu</option>
            <option value="EN">English</option>
            <option value="UR">Urdu</option>
          </select>
          <select className={field} value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">All years</option>
            {years.map((y) => <option key={y}>{y}</option>)}
          </select>
          <select className={field} value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      {error && <div role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{error}</div>}

      {!all && !error && (
        <div className="grid gap-3 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-36 animate-pulse rounded-xl bg-slate-200" />)}
        </div>
      )}

      {all && (
        <>
          <p className="mb-3 text-sm text-slate-600">{shown.length} of {all.length} judgments</p>
          {shown.length === 0 ? (
            <p className="rounded-xl bg-white p-6 text-slate-600">No judgments match your filters.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {shown.map((c) => {
                const ur = c.language === 'UR' ? 'urdu' : ''
                const saved = isSaved(c.id)
                return (
                  <div key={c.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-start justify-between gap-3">
                      <Link to={`/lawyer/research/${c.id}`} className={`font-semibold hover:underline ${ur}`}>{c.title}</Link>
                      <button
                        aria-label={saved ? 'Remove from saved' : 'Save judgment'}
                        aria-pressed={saved}
                        onClick={() => toggle(c.id)}
                        className={`-m-1 shrink-0 rounded-lg p-2 hover:bg-slate-100 ${saved ? 'text-teal-700' : 'text-slate-500'}`}
                      >
                        {saved ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                      </button>
                    </div>
                    <div className="mb-2 mt-1 text-sm text-slate-600">{c.court} · {c.citation} · {c.year}</div>
                    <p className={`line-clamp-3 text-sm text-slate-800 ${ur}`}>{c.passage}</p>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
      <Disclaimer />
    </div>
  )
}