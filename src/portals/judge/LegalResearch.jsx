import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, BookmarkCheck, Search, Quote } from 'lucide-react'
import { searchCases } from '../../services/api'
import { useSaved } from '../../context/SavedContext'
import { useJudgeData } from '../../context/JudgeDataContext'
import Disclaimer from '../../components/Disclaimer'

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'

export default function LegalResearch() {
  const { isSaved, toggle } = useSaved()
  const { cases, addNote } = useJudgeData()
  const [all, setAll] = useState(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [court, setCourt] = useState('')
  const [lang, setLang] = useState('')
  const [year, setYear] = useState('')
  const [onlySaved, setOnlySaved] = useState(false)
  const [citeFor, setCiteFor] = useState(null)
  const [citeCase, setCiteCase] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    searchCases({}).then(setAll).catch((e) => setError(e.message))
  }, [])

  const open = cases.filter((c) => c.status !== 'Decided')
  const courts = useMemo(() => (all ? [...new Set(all.map((c) => c.court))] : []), [all])
  const years = useMemo(() => (all ? [...new Set(all.map((c) => c.year))].sort((a, b) => b - a) : []), [all])

  const text = q.trim().toLowerCase()
  const shown = (all || [])
    .filter((c) => !court || c.court === court)
    .filter((c) => !lang || c.language === lang)
    .filter((c) => !year || String(c.year) === year)
    .filter((c) => !onlySaved || isSaved(c.id))
    .filter((c) => !text || `${c.title} ${c.citation} ${c.passage} ${c.keywords}`.toLowerCase().includes(text))
    .sort((a, b) => b.year - a.year)

  function startCite(id) {
    setMsg('')
    setCiteFor(citeFor === id ? null : id)
    setCiteCase(open[0] ? String(open[0].id) : '')
  }

  function cite(j) {
    const target = cases.find((c) => c.id === Number(citeCase))
    if (!target) return
    addNote(target.id, `Precedent noted: ${j.title}, ${j.citation} (${j.court}).`)
    setCiteFor(null)
    setMsg(`${j.citation} added to the history of ${target.number}.`)
  }

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold">Legal Research</h1>
      <p className="mb-5 text-sm text-slate-600">Search judgments by words, citation or court, and note precedents in your cases.</p>

      <div className="mb-5 flex flex-col gap-3">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search judgments"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by words, title or citation, e.g. bail, 2019 SCMR"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <select aria-label="Court" className={field} value={court} onChange={(e) => setCourt(e.target.value)}>
            <option value="">All courts</option>
            {courts.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select aria-label="Language" className={field} value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="">English and Urdu</option>
            <option value="EN">English</option>
            <option value="UR">Urdu</option>
          </select>
          <select aria-label="Year" className={field} value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">All years</option>
            {years.map((y) => <option key={y}>{y}</option>)}
          </select>
          <button
            type="button"
            aria-pressed={onlySaved}
            onClick={() => setOnlySaved(!onlySaved)}
            className={`h-10 rounded-lg border px-4 text-sm ${onlySaved ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700'}`}
          >
            Saved only
          </button>
        </div>
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}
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
            <p className="rounded-xl bg-white p-6 text-slate-600">No judgments match your search.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {shown.map((j) => {
                const ur = j.language === 'UR' ? 'urdu' : ''
                const saved = isSaved(j.id)
                return (
                  <div key={j.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-start justify-between gap-3">
                      <Link to={`/judge/research/${j.id}`} className={`font-semibold hover:underline ${ur}`}>{j.title}</Link>
                      <button
                        aria-label={saved ? 'Remove from saved' : 'Save judgment'}
                        aria-pressed={saved}
                        onClick={() => toggle(j.id)}
                        className={`-m-1 shrink-0 rounded-lg p-2 hover:bg-slate-100 ${saved ? 'text-teal-700' : 'text-slate-500'}`}
                      >
                        {saved ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                      </button>
                    </div>
                    <div className="mb-2 mt-1 text-sm text-slate-600">{j.court} · {j.citation} · {j.year}</div>
                    <p className={`line-clamp-3 flex-1 text-sm text-slate-800 ${ur}`}>{j.passage}</p>

                    {citeFor === j.id ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {open.length === 0 ? (
                          <p className="text-sm text-slate-600">You have no open cases to note this in.</p>
                        ) : (
                          <>
                            <select aria-label="Case to note this in" className={`${field} min-w-0 flex-1`} value={citeCase} onChange={(e) => setCiteCase(e.target.value)}>
                              {open.map((c) => <option key={c.id} value={c.id}>{c.number} · {c.title}</option>)}
                            </select>
                            <button onClick={() => cite(j)} className="h-10 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">Add</button>
                          </>
                        )}
                        <button onClick={() => setCiteFor(null)} className="h-10 rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">Cancel</button>
                      </div>
                    ) : (
                      <button onClick={() => startCite(j.id)} className="mt-3 flex min-h-[40px] items-center gap-2 self-start rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                        <Quote size={16} /> Note in a case
                      </button>
                    )}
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