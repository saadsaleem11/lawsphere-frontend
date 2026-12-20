import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, FolderOpen, Search, CheckCircle2, Circle } from 'lucide-react'
import { useJudgeCases } from './useJudgeCases'
import DocViewer from '../../components/DocViewer'

const KEY = 'ls_judge_reviewed'
const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'

function loadReviewed() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export default function CaseDocuments() {
  const { cases } = useJudgeCases()
  const [reviewed, setReviewed] = useState(loadReviewed)
  const [q, setQ] = useState('')
  const [caseId, setCaseId] = useState('')
  const [kind, setKind] = useState('')
  const [show, setShow] = useState('all')
  const [viewing, setViewing] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(reviewed))
    } catch {
      // storage unavailable, the list lives in memory only
    }
  }, [reviewed])

  const toggle = (id) => setReviewed((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))

  // Every document from every assigned case, in one list, newest first.
  const all = cases
    .flatMap((c) => c.documents.map((d) => ({ ...d, caseId: c.id, caseNumber: c.number, caseTitle: c.title })))
    .sort((a, b) => b.date.localeCompare(a.date))

  const kinds = [...new Set(all.map((d) => d.kind))]
  const pending = all.filter((d) => !reviewed.includes(d.id)).length

  const text = q.trim().toLowerCase()
  const shown = all
    .filter((d) => !caseId || d.caseId === caseId)
    .filter((d) => !kind || d.kind === kind)
    .filter((d) => show === 'all' || (show === 'pending' ? !reviewed.includes(d.id) : reviewed.includes(d.id)))
    .filter((d) => !text || `${d.name} ${d.filedBy} ${d.caseNumber} ${d.caseTitle}`.toLowerCase().includes(text))

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Case Documents</h1>
      <p className="mb-4 text-sm text-slate-600">
        Every document filed in your assigned cases. {pending} not reviewed yet.
      </p>

      <div className="mb-4 flex flex-col gap-3">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search documents"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by file name, filed by, or case"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <select aria-label="Case" className={field} value={caseId} onChange={(e) => setCaseId(e.target.value)}>
            <option value="">All cases</option>
            {cases.map((c) => <option key={c.id} value={c.id}>{c.number}</option>)}
          </select>
          <select aria-label="Document type" className={field} value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">All types</option>
            {kinds.map((k) => <option key={k}>{k}</option>)}
          </select>
          <select aria-label="Review status" className={field} value={show} onChange={(e) => setShow(e.target.value)}>
            <option value="all">Reviewed and not reviewed</option>
            <option value="pending">Not reviewed</option>
            <option value="done">Reviewed</option>
          </select>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <FolderOpen size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No documents match</p>
          <p className="text-sm text-slate-600">Try different filters.</p>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-600">{shown.length} of {all.length} documents</p>
          <ul className="space-y-2">
            {shown.map((d) => {
              const done = reviewed.includes(d.id)
              return (
                <li key={d.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                  <FileText size={20} className="mt-0.5 shrink-0 text-slate-500" />
                  <div className="min-w-0 flex-1">
                    <button onClick={() => { setViewing({ ...d, by: d.filedBy }); if (!done) toggle(d.id) }} className="block max-w-full truncate text-start font-semibold text-[#0E1A2B] underline-offset-2 hover:underline">{d.name}</button>
                    <div className="text-sm text-slate-600">{d.kind} · {d.filedBy} · {d.date}{d.sizeKb ? ` · ${d.sizeKb} KB` : ''}</div>
                    <Link to={`/judge/assigned/${d.caseId}`} className="text-sm font-semibold text-teal-700 hover:underline">
                      {d.caseNumber} · {d.caseTitle}
                    </Link>
                  </div>
                  <button
                    onClick={() => toggle(d.id)}
                    aria-pressed={done}
                    className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold ${
                      done ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    {done ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                    <span className="hidden sm:inline">{done ? 'Reviewed' : 'Mark reviewed'}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
      {viewing && <DocViewer doc={viewing} onClose={() => setViewing(null)} />}
      <p className="mt-4 text-xs text-slate-600">Tap a document to open it. Opening marks it as reviewed.</p>
    </div>
  )
}