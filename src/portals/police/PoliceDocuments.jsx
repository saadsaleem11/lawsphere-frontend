import { useRef, useState } from 'react'
import { FileText, FolderOpen, Upload, Download, Search } from 'lucide-react'
import { usePoliceData } from '../../context/PoliceDataContext'
import { todayStr } from '../../utils/dates'

const KINDS = ['Site plan', 'Medical report', 'Statement', 'Recovery memo', 'Challan', 'Photograph', 'Other']
const ALLOWED = ['pdf', 'docx', 'jpg', 'jpeg', 'png']
const MAX_MB = 50

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'
const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

export default function PoliceDocuments() {
  const data = usePoliceData()
  const { documents, firs, add, remove, log, firOf } = data
  const fileRef = useRef(null)
  const [file, setFile] = useState(null)
  const [up, setUp] = useState({ firId: String(firs[0]?.id || ''), kind: 'Other' })
  const [reportFir, setReportFir] = useState(String(firs[0]?.id || ''))
  const [q, setQ] = useState('')
  const [firFilter, setFirFilter] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const text = q.trim().toLowerCase()
  const shown = [...documents]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((d) => !firFilter || d.firId === Number(firFilter))
    .filter((d) => !text || `${d.name} ${d.kind} ${firOf(d.firId)?.number || ''}`.toLowerCase().includes(text))

  function pick(e) {
    setMsg('')
    const f = e.target.files?.[0]
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    if (!ALLOWED.includes(ext)) {
      setFile(null)
      return setErr('Only PDF, DOCX, JPG and PNG files are allowed.')
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setFile(null)
      return setErr(`The file is larger than ${MAX_MB} MB.`)
    }
    setErr('')
    setFile(f)
  }

  function upload() {
    const fir = firOf(Number(up.firId))
    if (!file) return setErr('Choose a file first.')
    if (!fir) return setErr('Choose the FIR this document belongs to.')
    add('documents', { firId: fir.id, name: file.name, kind: up.kind, date: todayStr(), sizeKb: Math.max(1, Math.round(file.size / 1024)) })
    log(fir.id, 'Note', `Document added: ${file.name} (${up.kind}).`)
    setMsg(`${file.name} added to ${fir.number}.`)
    setFile(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  function del(d) {
    if (!window.confirm(`Remove ${d.name}?`)) return
    remove('documents', d.id)
    setMsg(`${d.name} removed.`)
  }

  // Builds a plain-text investigation report from everything recorded for one FIR.
  function generateReport() {
    const fir = firOf(Number(reportFir))
    if (!fir) return
    const of = (list) => list.filter((x) => x.firId === fir.id)
    const lines = [
      'LAWSPHERE: INVESTIGATION REPORT',
      `Generated ${todayStr()}. Demo record, not an official document.`,
      '',
      `FIR: ${fir.number}`,
      `Police station: ${fir.station}`,
      `Offence: ${fir.offence} (${fir.sections})`,
      `Registered: ${fir.date}   Place: ${fir.place}`,
      `Status: ${fir.status}`,
      '',
      'SUMMARY',
      fir.summary,
      '',
      'INVESTIGATIONS',
      ...of(data.investigations).map((i) => `- ${i.title}: ${i.status}, officer ${i.officer}, deadline ${i.deadline}`),
      '',
      'PERSONS INVOLVED',
      ...of(data.persons).map((p) => `- ${p.role}: ${p.name}${p.status ? ` (${p.status})` : ''}${p.statement ? `. Statement: ${p.statement}` : ''}`),
      '',
      'EVIDENCE',
      ...of(data.evidence).map((e) => `- ${e.code} ${e.item} (${e.type}): ${e.status}, now at ${e.location}`),
      '',
      'FORENSIC REQUESTS',
      ...of(data.requests).map((r) => `- ${r.code} ${r.exam} at ${r.lab}: ${r.status}${r.report ? `. Report: ${r.report}` : ''}`),
      '',
      'PROGRESS',
      ...[...of(data.progress)].sort((a, b) => a.date.localeCompare(b.date)).map((p) => `- ${p.date} [${p.type}] ${p.text}`),
    ]
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `Investigation-report-${fir.number.replace(/\//g, '-')}.txt`
    a.click()
    URL.revokeObjectURL(url)
    setMsg(`Report for ${fir.number} downloaded.`)
  }

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Documents &amp; Reports</h1>
        <p className="text-sm text-slate-600">Store investigation documents and generate case reports.</p>
      </div>

      {msg && <div role="status" className="rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}
      {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 font-semibold">Add a document</h2>
          <div className="space-y-3">
            <label className="flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-300 p-4 text-center text-sm hover:bg-slate-50">
              <Upload size={22} className="text-slate-500" />
              <span className="font-semibold">{file ? file.name : 'Choose a file'}</span>
              <span className="text-xs text-slate-600">PDF, DOCX, JPG or PNG · up to {MAX_MB} MB</span>
              <input ref={fileRef} type="file" accept=".pdf,.docx,.jpg,.jpeg,.png" className="sr-only" onChange={pick} />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={label}>FIR
                <select className={input} value={up.firId} onChange={(e) => setUp({ ...up, firId: e.target.value })}>
                  {firs.map((f) => <option key={f.id} value={f.id}>{f.number}</option>)}
                </select>
              </label>
              <label className={label}>Type
                <select className={input} value={up.kind} onChange={(e) => setUp({ ...up, kind: e.target.value })}>
                  {KINDS.map((k) => <option key={k}>{k}</option>)}
                </select>
              </label>
            </div>
            <button onClick={upload} className="min-h-[44px] w-full rounded-lg bg-teal-700 text-sm font-semibold text-white">Add document</button>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-1 font-semibold">Generate an investigation report</h2>
          <p className="mb-3 text-sm text-slate-600">One text file with the FIR, persons, evidence, forensic results and progress.</p>
          <label className={label}>FIR
            <select className={input} value={reportFir} onChange={(e) => setReportFir(e.target.value)}>
              {firs.map((f) => <option key={f.id} value={f.id}>{f.number} · {f.offence}</option>)}
            </select>
          </label>
          <button onClick={generateReport} className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0B2239] text-sm font-semibold text-white">
            <Download size={16} /> Download report (.txt)
          </button>
        </section>
      </div>

      <section>
        <div className="mb-3 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              aria-label="Search documents"
              className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
              placeholder="Search by file name, type or FIR number"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select aria-label="FIR" className={`${field} h-11`} value={firFilter} onChange={(e) => setFirFilter(e.target.value)}>
            <option value="">All FIRs</option>
            {firs.map((f) => <option key={f.id} value={f.id}>{f.number}</option>)}
          </select>
        </div>

        {shown.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <FolderOpen size={32} className="mx-auto mb-3 text-slate-400" />
            <p className="font-semibold">No documents match</p>
            <p className="text-sm text-slate-600">Try different filters, or add a document.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {shown.map((d) => (
              <li key={d.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <FileText size={20} className="mt-0.5 shrink-0 text-slate-500" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{d.name}</div>
                  <div className="text-sm text-slate-600">{d.kind} · {firOf(d.firId)?.number} · {d.date} · {d.sizeKb} KB</div>
                </div>
                <button onClick={() => del(d)} className="min-h-[40px] shrink-0 rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50">Remove</button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="text-xs text-slate-600">Demo: only the file details are saved. Real file storage comes with the backend.</p>
    </div>
  )
}