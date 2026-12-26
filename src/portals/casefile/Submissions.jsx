import { useState } from 'react'
import { Plus, FileText, History, Send, Save, X, FlaskConical, Check } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import { Badge, Empty, PageHeader, area, fmt, input, primary, secondary } from './ui'

// Write, save as draft, submit, and resubmit statements or reports for an assigned case.
// Submitted records are never overwritten: a correction becomes a new version.
export function SubmissionEditor({ kind, cases, initial, extra, onClose }) {
  const { saveSubmission, latest } = useCaseFile()
  const last = initial ? latest(initial) : null
  const [f, setF] = useState({
    caseId: initial?.caseId || cases[0]?.id || '',
    title: last?.title || '',
    refNo: initial?.refNo || '',
    body: last?.body || '',
    fileName: last?.fileName || '',
    note: '',
  })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const locked = initial && initial.status !== 'Draft'

  function go(submit) {
    if (!f.caseId) return setErr('Choose the case.')
    if (f.title.trim().length < 3) return setErr('Give it a clear title.')
    if (f.body.trim().length < 10) return setErr('Write the statement or report text.')
    if (locked && !f.note.trim()) return setErr('Say what changed in this new version.')
    saveSubmission({ id: initial?.id, kind, ...f, title: f.title.trim(), body: f.body.trim(), ...(extra || {}) }, submit)
    onClose()
  }

  return (
    <div className="rounded-xl border border-teal-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">{initial ? (locked ? `New version of ${kind.toLowerCase()}` : `Edit draft`) : `New ${kind.toLowerCase()}`}</h2>
        <button onClick={onClose} aria-label="Close" className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"><X size={18} /></button>
      </div>
      {locked && (
        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          This record was already submitted. Your changes will be saved as version {initial.versions.length + 1}; the earlier version stays in the history.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          Case
          <select className={`${input} mt-1`} value={f.caseId} onChange={set('caseId')} disabled={!!initial}>
            {cases.map((c) => <option key={c.id} value={c.id}>{c.id} · {c.title}</option>)}
          </select>
        </label>
        <label className="text-sm">
          Reference number (optional)
          <input className={`${input} mt-1`} value={f.refNo} onChange={set('refNo')} placeholder={kind === 'Forensic report' ? 'e.g. PFSA-R-0001' : kind === 'Witness statement' ? 'e.g. WS-112-02' : 'e.g. IR-112-01'} />
        </label>
        <label className="text-sm sm:col-span-2">
          Title
          <input className={`${input} mt-1`} value={f.title} onChange={set('title')} placeholder={kind === 'Witness statement' ? 'Statement of …' : 'Report title'} />
        </label>
        <label className="text-sm sm:col-span-2">
          {kind === 'Witness statement' ? 'Statement' : 'Report text / summary'}
          <textarea rows={6} className={`${area} mt-1`} value={f.body} onChange={set('body')} />
        </label>
        <label className="text-sm sm:col-span-2">
          Attach signed copy (PDF or image)
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="mt-1 block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-teal-50 file:px-3 file:py-2 file:text-teal-800"
            onChange={(e) => setF({ ...f, fileName: e.target.files?.[0]?.name || f.fileName })}
          />
          {f.fileName && <span className="mt-1 block text-xs text-slate-600">Attached: {f.fileName}</span>}
        </label>
        {locked && (
          <label className="text-sm sm:col-span-2">
            What changed in this version
            <input className={`${input} mt-1`} value={f.note} onChange={set('note')} placeholder="Added the time the witness saw the accused." />
          </label>
        )}
      </div>
      {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        {!locked && <button onClick={() => go(false)} className={secondary}><Save size={16} />Save draft</button>}
        <button onClick={() => go(true)} className={primary}><Send size={16} />{locked ? 'Resubmit' : 'Submit'}</button>
      </div>
    </div>
  )
}

function VersionList({ s }) {
  return (
    <ol className="mt-3 space-y-2 border-s-2 border-slate-200 ps-4">
      {[...s.versions].reverse().map((v) => (
        <li key={v.v} className="text-sm">
          <div className="font-medium">Version {v.v} · {fmt(v.at)}</div>
          {v.note && <div className="text-slate-600">Change: {v.note}</div>}
          <p className="mt-1 whitespace-pre-line text-slate-700">{v.body}</p>
          {v.fileName && <div className="mt-1 text-xs text-slate-500">Attachment: {v.fileName}</div>}
        </li>
      ))}
    </ol>
  )
}

// Police only: send a submitted record to the forensic lab for an open examination on the same case.
function SendToLab({ s }) {
  const { requests, shareWithLab, user } = useCaseFile()
  const [msg, setMsg] = useState('')
  if (user?.role !== 'police' || s.status === 'Draft') return null
  const open = requests.filter((r) => r.caseId === s.caseId && r.status !== 'Completed')
  const sent = (s.labShares || []).map((x) => x.requestId)
  const left = open.filter((r) => !sent.includes(r.id))
  if (!open.length && !sent.length) return null
  return (
    <>
      {sent.map((id) => <span key={id} className="inline-flex min-h-[44px] items-center gap-1 text-sm text-emerald-800"><Check size={16} />{`Sent to forensic (${id})`}</span>)}
      {left.length === 1 && (
        <button onClick={() => { shareWithLab(s.id, left[0].id); setMsg(`Sent to the lab for ${left[0].id}.`) }} className={secondary}><FlaskConical size={16} />{`Send to forensic (${left[0].id})`}</button>
      )}
      {left.length > 1 && (
        <select aria-label="Send to forensic" value="" onChange={(e) => { if (e.target.value) { shareWithLab(s.id, e.target.value); setMsg(`Sent to the lab for ${e.target.value}.`) } }} className={`${input} w-auto`}>
          <option value="">Send to forensic…</option>
          {left.map((r) => <option key={r.id} value={r.id}>{`${r.id} · ${r.exam}`}</option>)}
        </select>
      )}
      {msg && <span role="status" className="sr-only">{msg}</span>}
    </>
  )
}

export function SubmissionCard({ s, onEdit, caseTitle }) {
  const { latest } = useCaseFile()
  const [open, setOpen] = useState(false)
  const v = latest(s)
  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-semibold">{s.title}</div>
          <div className="text-sm text-slate-600">
            {s.caseId}{caseTitle ? ` · ${caseTitle}` : ''}{s.refNo ? ` · ${s.refNo}` : ''} · v{s.versions.length} · {fmt(s.updatedAt)}
          </div>
        </div>
        <Badge status={s.status} />
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-slate-700">{v.body}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {onEdit && s.status !== 'Accepted' && (
          <button onClick={() => onEdit(s)} className={secondary}>
            <FileText size={16} />{s.status === 'Draft' ? 'Edit draft' : 'New version'}
          </button>
        )}
        <button onClick={() => setOpen((o) => !o)} className={secondary} aria-expanded={open}>
          <History size={16} />{open ? 'Hide history' : `History (${s.versions.length})`}
        </button>
        <SendToLab s={s} />
      </div>
      {open && <VersionList s={s} />}
    </li>
  )
}

// One page per record type, e.g. Witness Statements or Investigation Reports.
export default function SubmissionPage({ kind, title, sub, cases, extraFor }) {
  const { submissions, user, caseById } = useCaseFile()
  const [editing, setEditing] = useState(null) // null | 'new' | submission
  const caseIds = cases.map((c) => c.id)
  const mine = submissions.filter((s) => s.kind === kind && caseIds.includes(s.caseId) && s.by.email === user?.email)

  return (
    <div className="max-w-5xl space-y-5">
      <PageHeader title={title} sub={sub}>
        {cases.length > 0 && !editing && (
          <button onClick={() => setEditing('new')} className={primary}><Plus size={16} />{`New ${kind.toLowerCase()}`}</button>
        )}
      </PageHeader>
      {editing && (
        <SubmissionEditor
          kind={kind}
          cases={cases}
          initial={editing === 'new' ? null : editing}
          extra={extraFor ? extraFor(editing === 'new' ? null : editing) : undefined}
          onClose={() => setEditing(null)}
        />
      )}
      {cases.length === 0 ? (
        <Empty>No cases are assigned to you yet. You can submit records only for assigned cases.</Empty>
      ) : mine.length === 0 ? (
        <Empty>Nothing submitted yet. Use “New {kind.toLowerCase()}” to add one.</Empty>
      ) : (
        <ul className="space-y-3">
          {mine.map((s) => <SubmissionCard key={s.id} s={s} caseTitle={caseById(s.caseId)?.title} onEdit={setEditing} />)}
        </ul>
      )}
    </div>
  )
}
