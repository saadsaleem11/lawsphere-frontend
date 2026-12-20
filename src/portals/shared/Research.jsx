import { useState } from 'react'
import { searchCases } from '../../services/api'
import CaseCard from '../../components/CaseCard'
import Disclaimer from '../../components/Disclaimer'

export default function Research({ embedded = false, onReport }) {
  const [query, setQuery] = useState('')
  const [court, setCourt] = useState('')
  const [language, setLanguage] = useState('')
  const [year, setYear] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      setResults(await searchCases({ query, court, language, year }))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const field = 'h-10 rounded-md border border-slate-300 bg-white px-3 text-sm'
  return (
    <div className="max-w-4xl">
      {!embedded && <h1 className="text-2xl font-bold">AI Legal Research</h1>}
      <p className="mb-5 text-slate-600">Find similar cases, judgments and legal citations. English or Urdu.</p>

      <form onSubmit={submit} className="mb-5 flex flex-col gap-3">
        <div className="flex gap-3">
          <input
            className="h-11 flex-1 rounded-md border border-slate-300 px-3"
            placeholder="Describe the case or legal question, e.g. bail where trial is delayed"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="rounded-md bg-teal-800 px-6 font-semibold text-white">Search</button>
        </div>
        <div className="flex flex-wrap gap-3">
          <select className={field} value={court} onChange={(e) => setCourt(e.target.value)}>
            <option value="">All courts</option>
            <option>Supreme Court of Pakistan</option>
            <option>Lahore High Court</option>
            <option>Islamabad High Court</option>
          </select>
          <select className={field} value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="">English and Urdu</option>
            <option value="EN">English</option>
            <option value="UR">Urdu</option>
          </select>
          <input className={`${field} w-28`} placeholder="Year" value={year} onChange={(e) => setYear(e.target.value)} />
        </div>
      </form>

      {error && <div role="alert" className="rounded bg-red-50 p-3 text-red-800">{error}</div>}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-lg bg-slate-200" />)}
        </div>
      )}
      {!loading && results === null && <p className="text-slate-600">Enter a query and press Search to see ranked results.</p>}
      {!loading && results && results.length === 0 && (
        <p className="rounded-lg bg-white p-6 text-slate-600">No cases found. Try different filters.</p>
      )}
      {!loading && results && results.length > 0 && (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600">{results.length} ranked results</p>
            {onReport && (
              <button type="button" onClick={() => onReport(results.slice(0, 10), query)} className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:border-[#C9A45C]">Make a report from these results</button>
            )}
          </div>
          <div className="space-y-3">{results.map((c) => <CaseCard key={c.id} c={c} />)}</div>
        </>
      )}
      <Disclaimer />
    </div>
  )
}