import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderOpen, Upload, FileText, CheckCircle2 } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import Modal from '../../components/Modal'

const MAX_MB = 20
const OK = /\.(pdf|docx?|jpe?g|png)$/i
const sizeLabel = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)
const fmt = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

// Documents the client gives to their lawyer, such as an ID card copy or receipts.
// The client sees only what they sent. Court and lawyer files stay with the lawyer and the court.
export default function ClientDocuments() {
  const { clientCases, uploadDoc } = useCaseFile()
  const cases = clientCases().filter((c) => c.lawyer)
  const mine = cases.flatMap((c) => (c.docs || []).filter((d) => d.fromClient).map((d) => ({ ...d, caseTitle: c.title })))
    .sort((a, b) => b.at.localeCompare(a.at))

  const [open, setOpen] = useState(false)
  const [caseId, setCaseId] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  function start() {
    setCaseId(cases[0]?.id || '')
    setFile(null)
    setError('')
    setOpen(true)
  }

  function send() {
    if (!caseId) return setError('Choose the case.')
    if (!file) return setError('Choose a file.')
    if (!OK.test(file.name)) return setError('Only PDF, Word, JPG or PNG files.')
    if (file.size > MAX_MB * 1048576) return setError(`The file is larger than ${MAX_MB} MB.`)
    uploadDoc(caseId, { name: file.name, size: sizeLabel(file.size), file })
    setOpen(false)
    setDone(`${file.name} was sent to your lawyer.`)
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl">My Documents</h1>
          <p className="text-sm text-slate-600">Papers you send to your lawyer, such as your ID card copy or receipts.</p>
        </div>
        {cases.length > 0 && (
          <button onClick={start} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0E1A2B] px-4 text-sm font-semibold text-[#E3C98F]">
            <Upload size={16} /> Send a document
          </button>
        )}
      </div>

      {done && (
        <p role="status" className="mb-4 flex items-center gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">
          <CheckCircle2 size={16} /> {done}
        </p>
      )}

      {cases.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <FolderOpen size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No lawyer yet</p>
          <p className="text-sm text-slate-600">Once a lawyer accepts your case, you can send them documents here.</p>
          <Link to="/client/lawyers" className="mt-4 inline-block min-h-[44px] rounded-lg bg-[#0E1A2B] px-5 py-3 text-sm font-semibold text-[#E3C98F]">Find a lawyer</Link>
        </div>
      ) : mine.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <FolderOpen size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">You have not sent any documents</p>
          <p className="text-sm text-slate-600">Use “Send a document” to give your lawyer a file.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {mine.map((d) => (
            <li key={d.id} className="flex items-center gap-3 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4E9CF] text-[#9C7A33]"><FileText size={18} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{d.name}</span>
                <span className="block truncate text-xs text-slate-600">{d.caseTitle} · {d.size} · {fmt(d.at)}</span>
              </span>
              <span className="shrink-0 rounded-full bg-green-50 px-2.5 py-0.5 text-xs text-green-800">Sent to lawyer</span>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 text-xs text-slate-600">Court papers and your lawyer’s files are kept by your lawyer and the court. Ask your lawyer if you need a copy.</p>

      {open && (
        <Modal title="Send a document to your lawyer" onClose={() => setOpen(false)}>
          <div className="space-y-4">
            <label className="block text-sm font-medium">
              Case
              <select value={caseId} onChange={(e) => setCaseId(e.target.value)} className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm">
                {cases.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium">
              {`File (PDF, Word or image, up to ${MAX_MB} MB)`}
              <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={(e) => { setFile(e.target.files?.[0] || null); setError('') }} className="mt-1 block w-full text-sm" />
            </label>
            {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <div className="flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm font-semibold">Cancel</button>
              <button onClick={send} className="min-h-[44px] rounded-lg bg-[#0E1A2B] px-4 text-sm font-semibold text-[#E3C98F]">Send</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
