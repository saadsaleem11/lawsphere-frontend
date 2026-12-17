import { useState } from 'react'
import { FileText, Download } from 'lucide-react'
import { useForensicData } from '../../context/ForensicDataContext'

const statusStyle = {
  'To write': 'bg-slate-100 text-slate-700',
  Draft: 'bg-sky-50 text-sky-800',
  'In review': 'bg-amber-50 text-amber-800',
  'Returned for changes': 'bg-red-50 text-red-800',
  Approved: 'bg-teal-50 text-teal-800',
  Released: 'bg-emerald-50 text-emerald-800',
}
const TABS = ['Open', 'Approved and released']
const textarea = 'w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-sm'

export function downloadReport(c, evOf, firOf) {
  const r = c.lab.report
  const fir = firOf(c.firId)
  const items = Object.entries(c.lab.items || {}).map(([id, li]) => `- ${li.labNo}: ${evOf(Number(id))?.item || 'Item'} (${li.condition})`)
  const lines = [
    'FORENSIC EXAMINATION REPORT',
    `Request ${c.code} · FIR ${fir?.number || ''} · ${fir?.station || ''}`,
    `Examination: ${c.exam}`,
    `Analyst: ${c.lab.analyst}   Tests: ${(c.lab.tests || []).join(', ')}`,
    `Received: ${c.lab.received}`,
    '',
    'ITEMS EXAMINED',
    ...items,
    '',
    'FINDINGS',
    r.findings,
    '',
    'CONCLUSION',
    r.conclusion,
    '',
    r.status === 'Approved' ? `Approved by ${r.approvedBy} on ${r.approvedOn}` : `Status: ${r.status} (not approved)`,
    'Demo record. Not an official document.',
  ]
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `Forensic-report-${c.code}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

export default function ForensicReports() {
  const { cases, evOf, firOf, saveReport } = useForensicData()
  const [tab, setTab] = useState('Open')
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ findings: '', conclusion: '' })
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const statusOf = (c) => (c.stage === 'Released' ? 'Released' : c.lab?.report?.status || 'To write')
  const open = cases.filter((c) => (c.stage === 'Examination' && c.lab.examStatus === 'Completed') || c.stage === 'Reporting')
  const finished = cases.filter((c) => (c.stage === 'Approved' || c.stage === 'Released') && c.lab?.report)
  const shown = tab === 'Open' ? open : finished

  function startEdit(c) {
    setMsg('')
    setErr('')
    setEditId(c.id)
    setForm({ findings: c.lab.report?.findings || '', conclusion: c.lab.report?.conclusion || '' })
  }

  function save(c, submit) {
    if (form.findings.trim().length < 20) return setErr('Write the findings (at least 20 characters).')
    if (submit && form.conclusion.trim().length < 10) return setErr('Write a conclusion before submitting (at least 10 characters).')
    setErr('')
    saveReport(c, { findings: form.findings.trim(), conclusion: form.conclusion.trim() }, submit)
    setEditId(null)
    setMsg(submit ? `${c.code} sent for review and approval.` : `Draft of ${c.code} saved.`)
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Forensic Reports</h1>
      <p className="mb-4 text-sm text-slate-600">Write reports for completed examinations and send them for review.</p>

      <div className="mb-4 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => { setTab(t); setEditId(null) }}
            className={`min-h-[40px] rounded-lg border px-4 text-sm ${tab === t ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700'}`}
          >
            {t} ({t === 'Open' ? open.length : finished.length})
          </button>
        ))}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <FileText size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">{tab === 'Open' ? 'No reports to write' : 'No approved reports yet'}</p>
          <p className="text-sm text-slate-600">{tab === 'Open' ? 'Mark an examination as Completed to start its report.' : 'Approved reports will appear here.'}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((c) => {
            const st = statusOf(c)
            const r = c.lab.report
            const editable = tab === 'Open' && st !== 'In review'
            return (
              <li key={c.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{c.code} · {c.exam}</div>
                    <div className="text-sm text-slate-600">{firOf(c.firId)?.number} · analyst {c.lab.analyst || '—'} · tests: {(c.lab.tests || []).join(', ') || '—'}</div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[st]}`}>{st}</span>
                </div>

                {r?.status === 'Returned for changes' && r.comments && (
                  <div className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-900"><span className="font-semibold">Reviewer’s comments:</span> {r.comments}</div>
                )}

                {editId === c.id ? (
                  <div className="mt-4 space-y-3">
                    <label className="block text-sm font-semibold">Findings
                      <textarea className={`${textarea} mt-1 min-h-[140px]`} value={form.findings} onChange={(e) => setForm({ ...form, findings: e.target.value })} placeholder="What the tests showed, item by item." />
                    </label>
                    <label className="block text-sm font-semibold">Conclusion
                      <textarea className={`${textarea} mt-1 min-h-[90px]`} value={form.conclusion} onChange={(e) => setForm({ ...form, conclusion: e.target.value })} placeholder="e.g. The DNA profile from the blade matches the reference sample of the accused." />
                    </label>
                    {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => save(c, true)} className="min-h-[44px] rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white">Submit for review</button>
                      <button onClick={() => save(c, false)} className="min-h-[44px] rounded-lg border border-slate-300 px-5 text-sm font-semibold text-slate-800">Save draft</button>
                      <button onClick={() => { setEditId(null); setErr('') }} className="min-h-[44px] rounded-lg px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    {r && (
                      <div className="mt-3 space-y-1 text-sm text-slate-800">
                        <p className="whitespace-pre-wrap break-words"><span className="font-semibold">Findings:</span> {r.findings}</p>
                        {r.conclusion && <p className="whitespace-pre-wrap break-words"><span className="font-semibold">Conclusion:</span> {r.conclusion}</p>}
                        {r.approvedBy && <p className="text-slate-600">Approved by {r.approvedBy} on {r.approvedOn}</p>}
                      </div>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {editable && (
                        <button onClick={() => startEdit(c)} className="min-h-[40px] rounded-lg bg-[#0B2239] px-4 text-sm font-semibold text-white">
                          {r ? 'Edit report' : 'Write report'}
                        </button>
                      )}
                      {st === 'In review' && <span className="text-sm text-slate-600">Waiting for approval in Report Review &amp; Approval.</span>}
                      {r && (
                        <button onClick={() => downloadReport(c, evOf, firOf)} className="flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                          <Download size={16} /> Download .txt
                        </button>
                      )}
                    </div>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}