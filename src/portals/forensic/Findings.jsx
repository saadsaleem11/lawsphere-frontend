import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import { Empty, PageHeader, area, fmt, primary } from '../casefile/ui'

// Working findings for each examination; the formal report is written on the Reports page.
export default function Findings() {
  const { myRequests, addFinding, caseById } = useCaseFile()
  const reqs = myRequests().filter((r) => r.status !== 'Completed')
  const [text, setText] = useState({})
  const [err, setErr] = useState({})

  function add(id) {
    const t = (text[id] || '').trim()
    if (t.length < 5) return setErr({ ...err, [id]: 'Write the finding.' })
    addFinding(id, t)
    setText({ ...text, [id]: '' })
    setErr({ ...err, [id]: '' })
  }

  return (
    <div className="max-w-4xl space-y-5">
      <PageHeader title="Findings" sub="Record what each examination shows as you work. These notes feed the formal report." />
      {reqs.length === 0 ? <Empty>No active examinations.</Empty> : reqs.map((r) => (
        <section key={r.id} className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">{r.id} · {r.exam}</h2>
          <p className="mb-3 text-sm text-slate-600">{caseById(r.caseId)?.title}</p>
          {r.findings.length === 0 ? <Empty>No findings yet.</Empty> : (
            <ul className="mb-3 space-y-2 text-sm">{r.findings.map((f) => <li key={f.id} className="rounded-lg bg-slate-50 p-3"><span className="text-slate-500">{fmt(f.at)} · {f.by}</span><p className="mt-1">{f.text}</p></li>)}</ul>
          )}
          <textarea rows={3} className={area} value={text[r.id] || ''} onChange={(e) => setText({ ...text, [r.id]: e.target.value })} placeholder="e.g. DNA profile obtained from the blade matches the reference sample." />
          {err[r.id] && <p role="alert" className="mt-1 text-sm text-red-700">{err[r.id]}</p>}
          <button onClick={() => add(r.id)} className={`${primary} mt-3`}><Plus size={16} />Add finding</button>
        </section>
      ))}
    </div>
  )
}
