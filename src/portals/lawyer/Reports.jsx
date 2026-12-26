import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Printer, Download, X, FileText } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import { useSaved } from '../../context/SavedContext'
import { getCasesByIds } from '../../services/api'

// Cuts long text at a whole word and adds an ellipsis.
const shorten = (text, max) => {
  const t = String(text || '').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max)
  return `${cut.slice(0, cut.lastIndexOf(' ') > 20 ? cut.lastIndexOf(' ') : max).replace(/[\s,.;:]+$/, '')}…`
}

const KEY = 'ls_reports'
const DISCLAIMER =
  'Compiled from the records in LawSphere. Check every summary against the original judgment. This report does not predict case outcomes.'

const input = 'w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const today = () => new Date().toISOString().slice(0, 10)

function loadJson(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function caseSummaryText(c, clientName, docs, notes) {
  const lines = [
    'CASE SUMMARY',
    '',
    `Title: ${c.title}`,
    `Type: ${c.type}`,
    `Court: ${c.court || 'Not set'}`,
    `Stage: ${c.stage}`,
    `Client: ${clientName}`,
    `Next hearing: ${c.nextHearing || 'Not set'}`,
    '',
    `LINKED DOCUMENTS (${docs.length})`,
    ...(docs.length ? docs.map((d) => `- ${d.name} (version ${d.v || 1}, ${d.size || ''})`) : ['None']),
  ]
  if (notes.trim()) lines.push('', 'NOTES', notes.trim())
  lines.push('', `Generated on ${today()}`, DISCLAIMER)
  return lines.join('\n')
}

function researchText(title, list, notes) {
  const lines = [title.toUpperCase(), '', `Judgments included: ${list.length}`, '']
  list.forEach((c, i) => {
    lines.push(
      `${i + 1}. ${c.title}`,
      `   ${c.court} · ${c.citation} · ${c.year} · ${c.language === 'UR' ? 'Urdu' : 'English'}`,
      `   Passage: ${c.passage}`,
      '',
    )
  })
  if (notes.trim()) lines.push('NOTES', notes.trim(), '')
  lines.push(`Generated on ${today()}`, DISCLAIMER)
  return lines.join('\n')
}

export default function Reports({ embedded = false, seed = null }) {
  const { lawyerCases } = useCaseFile()
  const cases = lawyerCases()
  const { ids } = useSaved()
  const [kind, setKind] = useState('case')
  const [caseId, setCaseId] = useState('')
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [reports, setReports] = useState(() => loadJson(KEY))
  const [openId, setOpenId] = useState(null)

  const open = reports.find((r) => r.id === openId)

  // A report made from search results on the Search tab arrives here as `seed` and is generated at once.
  useEffect(() => {
    if (!seed?.list?.length) return
    const t = seed.query ? `Research report: ${shorten(seed.query, 60)}` : `Research report ${today()}`
    const full = { kind: 'research', title: t, text: researchText(t, seed.list, ''), id: Date.now(), date: today() }
    setReports((list) => {
      const next = [full, ...list]
      try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* memory only */ }
      return next
    })
    setOpenId(full.id)
  }, [seed])

  function persist(next) {
    setReports(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // storage unavailable, reports live in memory only
    }
  }

  async function generate(e) {
    e.preventDefault()
    setError('')
    let entry
    if (kind === 'case') {
      const c = cases.find((x) => x.id === caseId)
      if (!c) return setError('Choose a case first.')
      const clientName = c.client?.name || 'No client'
      const docs = c.docs || []
      entry = { kind, title: `Case summary: ${c.title}`, text: caseSummaryText(c, clientName, docs, notes) }
    } else {
      if (ids.length === 0) return setError('Save some judgments in the Case Law Library first, or make a report from search results on the Search tab.')
      setBusy(true)
      try {
        const list = await getCasesByIds(ids)
        const t = title.trim() || `Research report ${today()}`
        entry = { kind, title: t, text: researchText(t, list, notes) }
      } catch {
        setBusy(false)
        return setError('Could not load the saved judgments. Please try again.')
      }
      setBusy(false)
    }
    const full = { ...entry, id: Date.now(), date: today() }
    persist([full, ...reports])
    setOpenId(full.id)
    setNotes('')
  }

  function download(r) {
    const blob = new Blob([r.text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const name = r.title.replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '-') || 'report'
    a.href = url
    a.download = `${name}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  function remove(r) {
    if (!window.confirm(`Delete "${r.title}"?`)) return
    persist(reports.filter((x) => x.id !== r.id))
    if (openId === r.id) setOpenId(null)
  }

  const kindBtn = (key, label) => (
    <button
      type="button"
      aria-pressed={kind === key}
      onClick={() => { setKind(key); setError('') }}
      className={`min-h-[44px] rounded-lg border px-5 text-sm ${
        kind === key ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        {!embedded && <h1 className="text-2xl font-bold">Reports</h1>}
        <p className="text-sm text-slate-600">Generate case summaries and research reports.</p>
      </div>

      <form onSubmit={generate} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 md:p-6">
        <div role="group" aria-label="Report type" className="flex flex-wrap gap-2">
          {kindBtn('case', 'Case summary')}
          {kindBtn('research', 'Research report')}
        </div>

        {kind === 'case' ? (
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Case
            <select className={`${input} h-11`} value={caseId} onChange={(e) => setCaseId(e.target.value)}>
              <option value="">Choose a case</option>
              {cases.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
        ) : (
          <>
            <p className="text-sm text-slate-700">
              Uses your <b>{ids.length}</b> saved judgment{ids.length === 1 ? '' : 's'}.{' '}
              {ids.length === 0 && <Link to="/lawyer/library" className="font-semibold text-teal-700 hover:underline">Open the library</Link>}
            </p>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Report title
              <input className={`${input} h-11`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Bail precedents" />
            </label>
          </>
        )}

        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Notes (optional)
          <textarea className={`${input} min-h-[88px] py-2.5`} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} />
        </label>

        {error && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</div>}
        <button disabled={busy} className="min-h-[44px] rounded-lg bg-teal-700 px-6 text-sm font-semibold text-white disabled:opacity-60">
          {busy ? 'Generating…' : 'Generate report'}
        </button>
      </form>

      {open && (
        <section>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button onClick={() => window.print()} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0B2239] px-4 text-sm font-semibold text-white">
              <Printer size={16} /> Print / Save as PDF
            </button>
            <button onClick={() => download(open)} className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">
              <Download size={16} /> Download .txt
            </button>
            <button onClick={() => setOpenId(null)} className="ms-auto flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm text-slate-700 hover:bg-slate-100">
              <X size={16} /> Close
            </button>
          </div>
          <article className="print-area rounded-xl border border-slate-200 bg-white p-6 md:p-8">
            <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-teal-700">LawSphere · {open.date}</div>
            <h2 className="mb-4 text-xl font-bold">{open.title}</h2>
            <div dir="auto" className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-900">{open.text}</div>
          </article>
        </section>
      )}

      <section>
        <h2 className="mb-2 font-semibold">Your reports ({reports.length})</h2>
        {reports.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <FileText size={32} className="mx-auto mb-3 text-slate-400" />
            <p className="font-semibold">No reports yet</p>
            <p className="text-sm text-slate-600">Generate your first report above.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {reports.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="min-w-0">
                  <div className="truncate font-semibold">{r.title}</div>
                  <div className="text-sm text-slate-600">{r.kind === 'case' ? 'Case summary' : 'Research report'} · {r.date}</div>
                </div>
                <div className="flex gap-4 text-sm font-semibold">
                  <button onClick={() => setOpenId(r.id)} className="min-h-[44px] text-teal-700">Open</button>
                  <button onClick={() => remove(r)} className="min-h-[44px] text-red-700">Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}