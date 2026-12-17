import { useState } from 'react'
import { Sparkles, Send } from 'lucide-react'
import { searchCases } from '../../services/api'
import { useJudgeData } from '../../context/JudgeDataContext'
import CaseCard from '../../components/CaseCard'
import Disclaimer from '../../components/Disclaimer'

const field = 'h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm'

const suggestions = [
  'Bail where the trial is delayed',
  'Weight of a forensic report without chain of custody',
  'Eviction for default in rent',
  'Right to a fair trial',
]

export default function AIAssistant() {
  const { cases, addNote } = useJudgeData()
  const open = cases.filter((c) => c.status !== 'Decided')

  const [caseId, setCaseId] = useState('')
  const [question, setQuestion] = useState('')
  const [language, setLanguage] = useState('')
  const [asked, setAsked] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')

  const linked = cases.find((c) => c.id === Number(caseId))

  async function ask(text) {
    const q = (text ?? question).trim()
    // With a case chosen, its facts are added to the question so the search has more to match on.
    const full = [q, linked ? `${linked.type} ${linked.summary}` : ''].join(' ').trim()
    setMsg('')
    if (full.length < 3) return setError('Type a question, or choose one of your cases.')
    setError('')
    setLoading(true)
    setAsked(q || `Cases similar to ${linked.number}`)
    try {
      setResults(await searchCases({ query: full, language }))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function submit(e) {
    e.preventDefault()
    ask()
  }

  function pickSuggestion(s) {
    setQuestion(s)
    ask(s)
  }

  function noteTop() {
    if (!linked || !results?.length) return
    const top = results.slice(0, 3).map((r) => r.citation).join('; ')
    addNote(linked.id, `AI research: similar precedents found: ${top}.`)
    setMsg(`The top ${Math.min(3, results.length)} citations were added to the history of ${linked.number}.`)
  }

  return (
    <div className="max-w-4xl">
      <h1 className="flex items-center gap-2 text-2xl font-bold">
        <Sparkles size={24} className="text-teal-700" /> AI Research Assistant
      </h1>
      <p className="mb-5 text-sm text-slate-600">Ask a legal question, or pick one of your cases, to find similar judgments ranked by relevance.</p>

      <form onSubmit={submit} className="mb-4 space-y-3 rounded-xl border border-slate-200 bg-white p-4 md:p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Use the facts of a case (optional)
            <select className={field} value={caseId} onChange={(e) => setCaseId(e.target.value)}>
              <option value="">No case, question only</option>
              {open.map((c) => <option key={c.id} value={c.id}>{c.number} · {c.title}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Language of judgments
            <select className={field} value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="">English and Urdu</option>
              <option value="EN">English</option>
              <option value="UR">Urdu</option>
            </select>
          </label>
        </div>

        {linked && (
          <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
            <span className="font-semibold">Case facts used:</span> {linked.summary}
          </p>
        )}

        <div className="flex gap-2">
          <label htmlFor="aiq" className="sr-only">Your question</label>
          <input
            id="aiq"
            className={`${field} min-w-0 flex-1`}
            placeholder="e.g. Can bail be granted when the trial is delayed?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button disabled={loading} className="flex h-11 items-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white disabled:opacity-60">
            <Send size={16} /> <span className="hidden sm:inline">Ask</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => pickSuggestion(s)}
              className="min-h-[36px] rounded-full border border-slate-300 bg-white px-3 text-xs text-slate-700 hover:bg-slate-50"
            >
              {s}
            </button>
          ))}
        </div>
      </form>

      {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-lg bg-slate-200" />)}
        </div>
      )}

      {!loading && results === null && !error && (
        <p className="text-sm text-slate-600">Results appear here, with the most similar judgment first.</p>
      )}

      {!loading && results && (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600">
              {results.length} results for <span className="font-semibold text-slate-800">“{asked}”</span>
            </p>
            {linked && results.length > 0 && (
              <button onClick={noteTop} className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                Note top 3 in {linked.number}
              </button>
            )}
          </div>
          {results.length === 0 ? (
            <p className="rounded-lg bg-white p-6 text-slate-600">No similar judgments found. Try other words or another language.</p>
          ) : (
            <div className="space-y-3">{results.map((c) => <CaseCard key={c.id} c={c} />)}</div>
          )}
        </>
      )}

      <p className="mt-6 text-xs text-slate-600">
        Demo: ranking uses keyword matching on sample records. The real AI model will be connected by the backend team.
      </p>
      <Disclaimer />
    </div>
  )
}