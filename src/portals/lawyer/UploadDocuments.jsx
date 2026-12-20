import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCaseFile } from '../../context/CaseFileContext'

const MAX_MB = 100
const KEY = 'ls_documents'
const TYPES = ['Petition', 'Court order', 'Evidence', 'Contract', 'Client document', 'Other']
const OK = /\.(pdf|docx|jpe?g|png)$/i
const IMG = /\.(jpe?g|png)$/i

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function save(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // storage unavailable, list lives in memory only
  }
}

const field = 'h-10 max-w-full rounded-md border border-slate-300 bg-white px-3 text-sm'
const btn = 'inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-md border border-teal-800 px-4 py-2 text-center text-sm font-semibold text-teal-800 hover:bg-teal-50 sm:w-auto'

export default function UploadDocuments({ embedded = false }) {
  const { lawyerCases } = useCaseFile()
  const cases = lawyerCases()
  const [docs, setDocs] = useState(load)
  const [queue, setQueue] = useState([])
  const [errors, setErrors] = useState([])
  const [language, setLanguage] = useState('EN')
  const [docType, setDocType] = useState('Petition')
  const [caseId, setCaseId] = useState('')
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  function pick(fileList) {
    const good = []
    const bad = []
    Array.from(fileList).forEach((f) => {
      if (!OK.test(f.name)) bad.push(`${f.name}: only PDF, DOCX, JPG or PNG are allowed.`)
      else if (f.size > MAX_MB * 1024 * 1024) bad.push(`${f.name}: must be under ${MAX_MB} MB.`)
      else good.push({ file: f, preview: IMG.test(f.name) ? URL.createObjectURL(f) : null })
    })
    setErrors(bad)
    setQueue((q) => [...q, ...good])
  }

  function unqueue(i) {
    setQueue((q) => q.filter((_, idx) => idx !== i))
  }

  function submit() {
    setBusy(true)
    // Simulated processing. The real backend will store the files and extract text.
    setTimeout(() => {
      const date = new Date().toISOString().slice(0, 10)
      const entries = queue.map((q, i) => ({
        id: Date.now() + i,
        name: q.file.name,
        sizeKb: Math.round(q.file.size / 1024),
        language,
        docType,
        caseId: caseId || null,
        date,
        status: 'Processed',
      }))
      const next = [...entries, ...docs]
      setDocs(next)
      save(next)
      setQueue([])
      setBusy(false)
    }, 1200)
  }

  function remove(d) {
    if (!window.confirm(`Remove "${d.name}"?`)) return
    const next = docs.filter((x) => x.id !== d.id)
    setDocs(next)
    save(next)
  }

  const onChoose = (e) => {
    pick(e.target.files)
    e.target.value = ''
  }

  const caseTitle = (id) => cases.find((c) => c.id === id)?.title || 'Not linked'
  const shown = docs
    .filter((d) => !typeFilter || d.docType === typeFilter)
    .filter((d) => d.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="max-w-5xl">
      {!embedded && <h1 className="text-2xl font-bold">Research Uploads</h1>}
      <p className="mb-5 text-slate-600">Upload English and Urdu legal files for AI research: PDF, Word (DOCX), or scanned images (JPG, PNG). Files for the court go in the Documents tab of each case.</p>

      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true) }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files) }}
        className={`rounded-lg border-2 border-dashed bg-white p-4 text-center sm:p-6 ${over ? 'border-teal-700' : 'border-slate-400'}`}
      >
        <div className="font-semibold">Drag files here, or choose an option</div>
        <div className="mb-4 text-sm text-slate-600">PDF, DOCX, JPG, PNG · up to {MAX_MB} MB each</div>
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
          <label className={btn}>
            Take a photo
            <input type="file" accept="image/jpeg,image/png" capture="environment" className="hidden" onChange={onChoose} />
          </label>
          <label className={btn}>
            Choose from photos
            <input type="file" multiple accept="image/jpeg,image/png" className="hidden" onChange={onChoose} />
          </label>
          <label className={btn}>
            Upload files
            <input type="file" multiple accept=".pdf,.docx,.jpg,.jpeg,.png" className="hidden" onChange={onChoose} />
          </label>
        </div>
      </div>

      {errors.length > 0 && (
        <div role="alert" className="mt-3 rounded bg-red-50 p-3 text-sm text-red-800">
          {errors.map((m) => <div key={m}>{m}</div>)}
        </div>
      )}

      {queue.length > 0 && (
        <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
          <div className="mb-3 font-semibold">Ready to upload ({queue.length})</div>
          <ul className="mb-4 space-y-2">
            {queue.map((q, i) => (
              <li key={q.file.name + i} className="flex items-center gap-3 text-sm">
                {q.preview ? (
                  <img src={q.preview} alt="" className="h-12 w-12 rounded object-cover" />
                ) : (
                  <span className="flex h-12 w-12 items-center justify-center rounded bg-slate-100 text-xs font-semibold text-slate-600">
                    {q.file.name.split('.').pop().toUpperCase()}
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate">{q.file.name}</span>
                <button className="font-semibold text-red-700" onClick={() => unqueue(i)}>Remove</button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <select className={field} value={docType} onChange={(e) => setDocType(e.target.value)}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            <select className={field} value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="EN">English</option>
              <option value="UR">Urdu</option>
            </select>
            <select className={field} value={caseId} onChange={(e) => setCaseId(e.target.value)}>
              <option value="">Not linked to a case</option>
              {cases.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            <button
              onClick={submit}
              disabled={busy}
              className="rounded-md bg-teal-800 px-6 py-2 font-semibold text-white disabled:opacity-50"
            >
              {busy ? 'Processing…' : `Upload ${queue.length} file(s)`}
            </button>
          </div>
        </div>
      )}

      <div className="mb-2 mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Uploaded documents ({docs.length})</h2>
        <div className="flex w-full gap-3 sm:w-auto">
          <input className={`${field} min-w-0 flex-1 sm:w-48 sm:flex-none`} placeholder="Search by file name" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className={field} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All types</option>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-lg bg-white p-5 text-slate-600">
          {docs.length === 0 ? 'No documents uploaded yet.' : 'No documents match your search.'}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">File</th><th className="p-3">Type</th><th className="p-3">Language</th>
                <th className="p-3">Case</th><th className="p-3">Date</th><th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {shown.map((d) => (
                <tr key={d.id} className="border-t border-slate-100">
                  <td className="p-3 font-semibold">{d.name}<div className="text-xs font-normal text-slate-600">{d.sizeKb} KB · {d.status}</div></td>
                  <td className="p-3">{d.docType || 'Other'}</td>
                  <td className="p-3">{d.language === 'UR' ? 'Urdu' : 'English'}</td>
                  <td className="p-3">{caseTitle(d.caseId)}</td>
                  <td className="p-3">{d.date}</td>
                  <td className="whitespace-nowrap p-3">
                    <Link to="/lawyer/research" className="mr-3 font-semibold text-teal-800">Find similar cases</Link>
                    <button className="font-semibold text-red-700" onClick={() => remove(d)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-6 text-xs text-slate-600">
        Text extraction and OCR for scanned images are simulated in this frontend. Only file details are stored here; the backend will handle the files themselves.
      </p>
    </div>
  )
}