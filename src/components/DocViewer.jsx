import { Eye, FileText } from 'lucide-react'
import Modal from './Modal'
import { fileFor } from '../utils/fileStore'
import { fmtDate } from '../portals/casefile/ui'

// Opens one document of a case.
// A written submission (police or forensic) shows its full text. An uploaded file opens if it was
// picked in this browser session; otherwise only its details are known until the backend stores files.
export default function DocViewer({ doc, onClose }) {
  const file = doc.caseId && doc.docId ? fileFor(`${doc.caseId}/${doc.docId}/${doc.v || 1}`) : null
  const isImg = file && /^image\//.test(file.type)
  const isPdf = file && file.type === 'application/pdf'

  return (
    <Modal title={doc.name} onClose={onClose} wide>
      <dl className="mb-4 grid grid-cols-2 gap-2 text-sm">
        {doc.kind && <div><dt className="text-slate-500">Type</dt><dd className="font-medium">{doc.kind}</dd></div>}
        <div><dt className="text-slate-500">From</dt><dd className="font-medium">{doc.by || '—'}</dd></div>
        <div><dt className="text-slate-500">Date</dt><dd className="font-medium">{fmtDate(doc.at)}</dd></div>
        {doc.v && <div><dt className="text-slate-500">Version</dt><dd className="font-medium">{`v${doc.v}`}{doc.size ? ` · ${doc.size}` : ''}</dd></div>}
      </dl>

      {doc.body ? (
        <article dir="auto" className="max-h-[50vh] overflow-y-auto whitespace-pre-line rounded-lg border border-slate-200 bg-[#FBF9F4] p-4 text-sm leading-7">{doc.body}</article>
      ) : file ? (
        <div className="space-y-3">
          {isImg && <img src={file.url} alt={doc.name} className="max-h-[50vh] w-full rounded-lg border border-slate-200 object-contain" />}
          {isPdf && <iframe src={file.url} title={doc.name} className="h-[50vh] w-full rounded-lg border border-slate-200" />}
          <a href={file.url} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0E1A2B] px-4 text-sm font-semibold text-[#E3C98F]"><Eye size={16} />Open file</a>
        </div>
      ) : (
        <div className="rounded-lg bg-slate-50 p-5 text-center text-sm text-slate-600">
          <FileText size={28} className="mx-auto mb-2 text-slate-400" />
          The file itself is not stored in this demo, only its details. Files uploaded in this browser session open here; the backend will keep every file.
        </div>
      )}
      {doc.attachment && <p className="mt-2 text-xs text-slate-500">{`Attachment: ${doc.attachment}`}</p>}
    </Modal>
  )
}
