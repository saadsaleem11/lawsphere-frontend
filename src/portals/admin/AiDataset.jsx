import { useState } from 'react'
import { Cpu, Play, RotateCcw, Search } from 'lucide-react'
import { useAdminData } from '../../context/AdminDataContext'
import { cases as library } from '../../data/cases'
import { searchCases } from '../../services/api'
import { todayStr } from '../../utils/dates'

const STAGES = ['Queued', 'Processing', 'Indexed', 'Failed']
const stageStyle = {
  Queued: 'text-slate-700',
  Processing: 'text-amber-700',
  Indexed: 'text-teal-700',
  Failed: 'text-red-700',
}

// Sample figures for the demo; the backend will report the real ones.
const QUALITY = [
  { label: 'Searches this week', value: '1,284' },
  { label: 'Average response time', value: '0.8 s' },
  { label: 'Results marked useful', value: '82%' },
  { label: 'Urdu queries', value: '17%' },
]

export default function AiDataset() {
  const { dataset, jobs, add, update } = useAdminData()
  const [msg, setMsg] = useState('')
  const [q, setQ] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)

  const count = (s) => (s === 'Indexed' ? library.length : 0) + dataset.filter((d) => d.status === s).length
  const total = library.length + dataset.length
  const pct = total ? Math.round((count('Indexed') / total) * 100) : 0

  // Demo: each run moves records one stage along the pipeline.
  function run() {
    const processing = dataset.filter((d) => d.status === 'Processing')
    const queued = dataset.filter((d) => d.status === 'Queued')
    if (processing.length + queued.length === 0) return setMsg('Nothing waiting. Add records in Case Database, or retry failed ones.')
    processing.forEach((d) => update('dataset', d.id, { status: 'Indexed', error: '' }, 'Indexed record', d.citation))
    queued.forEach((d) => update('dataset', d.id, { status: 'Processing' }, 'Started processing record', d.citation))
    add('jobs', { name: 'Indexing run', started: todayStr(), status: 'Completed', docs: processing.length + queued.length }, 'Ran indexing job', `${processing.length + queued.length} records`)
    setMsg(`${processing.length} record${processing.length === 1 ? '' : 's'} indexed, ${queued.length} moved to processing.`)
  }

  function retry(d) {
    update('dataset', d.id, { status: 'Queued', error: '' }, 'Retried failed record', d.citation)
    setMsg(`${d.citation} queued again.`)
  }

  async function test(e) {
    e.preventDefault()
    if (q.trim().length < 3) return
    setLoading(true)
    try {
      setResults((await searchCases({ query: q })).slice(0, 3))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">AI &amp; Dataset Management</h1>
          <p className="text-sm text-slate-600">Monitor document processing, indexing and search quality.</p>
        </div>
        <button onClick={run} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
          <Play size={16} /> Run indexing
        </button>
      </div>

      {msg && <div role="status" className="rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <h2 className="font-semibold">Indexing progress</h2>
          <span className="text-slate-600">{count('Indexed')} of {total} records searchable</span>
        </div>
        <div className="h-3 rounded-full bg-slate-100">
          <div className="h-3 rounded-full bg-teal-600 transition-all" style={{ width: `${pct}%` }} />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STAGES.map((s) => (
            <div key={s} className="rounded-lg bg-slate-50 p-3">
              <dd className={`text-2xl font-bold ${stageStyle[s]}`}>{count(s)}</dd>
              <dt className="text-sm text-slate-600">{s}</dt>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 font-semibold">Waiting or failed</h2>
          {dataset.filter((d) => d.status !== 'Indexed').length === 0 ? (
            <p className="text-sm text-slate-600">Every record is indexed.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {dataset.filter((d) => d.status !== 'Indexed').map((d) => (
                <li key={d.id} className="flex items-start gap-3 py-2.5 text-sm">
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold" dir="ltr">{d.citation}</div>
                    <div className={stageStyle[d.status]}>{d.status}{d.error ? ` · ${d.error}` : ''}</div>
                  </div>
                  {d.status === 'Failed' && (
                    <button onClick={() => retry(d)} className="flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-slate-300 px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50">
                      <RotateCcw size={14} /> Retry
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 font-semibold">Job history</h2>
          <ul className="divide-y divide-slate-100">
            {jobs.slice(0, 6).map((j) => (
              <li key={j.id} className="py-2.5 text-sm">
                <div className="font-semibold">{j.name}</div>
                <div className="text-slate-600">{j.started} · {j.docs} record{j.docs === 1 ? '' : 's'} · {j.status}</div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-1 font-semibold">Search quality</h2>
        <p className="mb-3 text-xs text-slate-600">Sample figures for the demo.</p>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {QUALITY.map((m) => (
            <div key={m.label} className="rounded-lg bg-slate-50 p-3">
              <dd className="text-xl font-bold text-teal-700">{m.value}</dd>
              <dt className="text-sm text-slate-600">{m.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-semibold">Test the search</h2>
        <form onSubmit={test} className="flex gap-2">
          <label htmlFor="tq" className="sr-only">Test query</label>
          <input id="tq" className="h-11 min-w-0 flex-1 rounded-lg border border-slate-400 bg-white px-3 text-sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. bail delay trial" />
          <button disabled={loading} className="flex h-11 items-center gap-2 rounded-lg bg-[#0B2239] px-4 text-sm font-semibold text-white disabled:opacity-60">
            <Search size={16} /> Test
          </button>
        </form>
        {loading && <div className="mt-3 h-20 animate-pulse rounded-lg bg-slate-100" />}
        {!loading && results && (
          <ol className="mt-3 space-y-2">
            {results.map((r, i) => (
              <li key={r.id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm">
                <span className="text-slate-500">{i + 1}.</span>
                <div className="min-w-0 flex-1">
                  <div className={`truncate font-semibold ${r.language === 'UR' ? 'urdu' : ''}`}>{r.title}</div>
                  <div className="text-slate-600" dir="ltr">{r.citation}</div>
                </div>
                <span className="font-bold text-teal-700">{Math.round(r.score * 100)}%</span>
              </li>
            ))}
          </ol>
        )}
      </section>
      <p className="flex items-center gap-2 text-xs text-slate-600"><Cpu size={14} /> The real AI model and index are run by the backend. This page simulates them for the demo.</p>
    </div>
  )
}