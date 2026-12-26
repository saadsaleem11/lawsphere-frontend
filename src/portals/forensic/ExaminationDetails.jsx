import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useCaseFile, REQ_STATUSES } from '../../context/CaseFileContext'
import { Badge, Card, Empty, fmt, fmtDate, input } from '../casefile/ui'
import MoreTime from '../../components/MoreTime'
import DocViewer from '../../components/DocViewer'

export default function ExaminationDetails() {
  const { id } = useParams()
  const { myRequests, caseById, ref, setRequestStatus, subsFor, logView, sentToLab, latest } = useCaseFile()
  const [viewing, setViewing] = useState(null)
  const r = myRequests().find((x) => x.id === id)
  const c = r && caseById(r.caseId)

  useEffect(() => {
    if (r) logView(r.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r?.id])

  const back = (
    <Link to="/forensic/requests" className="mb-3 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-teal-700"><ArrowLeft size={16} /> Assigned requests</Link>
  )
  if (!r) return <div>{back}<div role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">This request is not assigned to you, or it does not exist.</div></div>

  const reports = subsFor(r.caseId).filter((s) => s.requestId === r.id)
  // The lab can only pick a status that matches what has really happened.
  const received = r.evidence.some((e) => e.received)
  const hasReport = reports.some((s) => s.status !== 'Draft')
  const allowedStatus = (s) => {
    if (['Clarification requested', 'Cancelled'].includes(s)) return false // set by the court
    if (['Evidence received', 'In examination'].includes(s)) return received
    if (['Report submitted', 'Completed'].includes(s)) return hasReport
    return !hasReport
  }

  return (
    <div className="max-w-4xl space-y-5">
      {back}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold tracking-wide text-teal-700">{r.id}</div>
          <h1 className="text-2xl font-bold">{r.exam}</h1>
          <p className="text-sm text-slate-600">{c?.id} · {c?.title}</p>
        </div>
        <Badge status={r.status} />
      </div>

      <Card title="Request">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-500">Authority / reference</dt><dd>{r.authority}</dd></div>
          <div><dt className="text-slate-500">Came from</dt><dd>{r.source === 'police' ? `Police referral by ${r.requestedBy.name}` : r.requestedBy.role === 'judge' ? 'Court order' : `Court-approved, asked by ${r.requestedBy.name}`}</dd></div>
          {r.reason && <div className="sm:col-span-2"><dt className="text-slate-500">What to find out</dt><dd>{r.reason}</dd></div>}
          <div><dt className="text-slate-500">Date</dt><dd>{fmt(r.date)}</dd></div>
          <div><dt className="text-slate-500">Due</dt><dd>{fmtDate(r.due)}{!['Report submitted', 'Completed'].includes(r.status) && <MoreTime kind="forensic" target={r} caseId={r.caseId} />}</dd></div>
          <div><dt className="text-slate-500">FIR</dt><dd>{ref(c, 'FIR')}</dd></div>
          <div><dt className="text-slate-500">Court case</dt><dd>{ref(c, 'Court')}</dd></div>
        </dl>
        <p className="mt-3 text-sm text-slate-700">{c?.summary}</p>
        <p className="mt-2 text-xs text-slate-600">Receive evidence, record findings and write reports from Evidence &amp; Custody, Findings and Forensic Reports in the menu.</p>
        <label className="mt-4 block max-w-xs text-sm">
          Examination status
          <select className={`${input} mt-1`} value={r.status} disabled={['Completed', 'Cancelled'].includes(r.status)} onChange={(e) => allowedStatus(e.target.value) && setRequestStatus(r.id, e.target.value)}>
            {REQ_STATUSES.map((s) => <option key={s} disabled={s !== r.status && !allowedStatus(s)}>{s}</option>)}
          </select>
        </label>
        <p className="mt-1 text-xs text-slate-500">{hasReport ? 'The report is in. The court marks the request completed.' : received ? 'Report submitted becomes available once you submit a report.' : 'Receive the evidence first to start the examination.'}</p>
      </Card>

      <Card title={`Evidence (${r.evidence.length})`}>
        <ul className="divide-y divide-slate-100 text-sm">
          {r.evidence.map((e) => (
            <li key={e.code} className="flex flex-wrap items-start justify-between gap-2 py-2">
              <span className="min-w-0"><span className="font-semibold">{e.code}</span> · {e.item}{e.received && <span className="block text-slate-600">{e.seal} · {e.condition}</span>}</span>
              <Badge status={e.received ? 'Evidence received' : 'Assigned'} />
            </li>
          ))}
        </ul>
      </Card>

      {sentToLab(r.id).length > 0 && (
        <Card title="Sent to you by the police">
          <ul className="divide-y divide-slate-100">
            {sentToLab(r.id).map((x) => {
              const v = latest(x)
              return (
                <li key={x.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <button onClick={() => setViewing({ name: x.title, kind: x.kind, by: x.by.name, at: x.updatedAt, v: x.versions.length, body: v.body, attachment: v.fileName })} className="min-w-0 flex-1 break-all text-start font-medium underline-offset-2 hover:underline">{x.title}</button>
                  <span className="text-xs text-slate-500">{x.kind} · {x.by.name}</span>
                </li>
              )
            })}
          </ul>
        </Card>
      )}

      {(c?.docs || []).some((d) => d.forensic) && (
        <Card title="Documents shared with you by counsel">
          <ul className="divide-y divide-slate-100">
            {c.docs.filter((d) => d.forensic).map((d) => (
              <li key={d.id} className="flex items-center gap-3 py-2.5 text-sm">
                <button onClick={() => setViewing({ ...d, caseId: c.id, docId: d.id, kind: 'Shared by counsel' })} className="min-w-0 flex-1 break-all text-start font-medium underline-offset-2 hover:underline">{d.name} <span className="font-normal text-slate-500">v{d.v}</span></button>
                <span className="text-xs text-slate-500">{d.by} · {fmtDate(d.at)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card title={`Findings (${r.findings.length})`}>
        {r.findings.length === 0 ? <Empty>No findings recorded yet.</Empty> : (
          <ul className="space-y-2 text-sm">{r.findings.map((f) => <li key={f.id}><span className="text-slate-500">{fmt(f.at)} · {f.by}:</span> {f.text}</li>)}</ul>
        )}
      </Card>

      <Card title={`Reports (${reports.length})`}>
        {reports.length === 0 ? <Empty>No report submitted yet.</Empty> : (
          <ul className="divide-y divide-slate-100">{reports.map((s) => <li key={s.id} className="flex justify-between gap-3 py-2 text-sm"><span>{s.title} · v{s.versions.length}</span><Badge status={s.status} /></li>)}</ul>
        )}
      </Card>
      {viewing && <DocViewer doc={viewing} onClose={() => setViewing(null)} />}
    </div>
  )
}
