import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, FileText } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import { Badge, Card, Empty, fmt, fmtDate } from '../casefile/ui'
import ForensicPanel from '../../components/ForensicPanel'
import InvestigationPanel from '../../components/InvestigationPanel'
import DocViewer from '../../components/DocViewer'

export default function PoliceCaseDetails() {
  const { id } = useParams()
  const { myCases, subsFor, clarifications, user, logView } = useCaseFile()
  const c = myCases().find((x) => x.id === decodeURIComponent(id))
  const [viewing, setViewing] = useState(null)

  useEffect(() => {
    if (c) logView(c.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c?.id])

  const back = (
    <Link to="/police/cases" className="mb-3 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-teal-700">
      <ArrowLeft size={16} /> Assigned cases
    </Link>
  )
  if (!c) return <div>{back}<div role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">This case is not assigned to you, or it does not exist.</div></div>

  const mine = subsFor(c.id).filter((s) => s.by.email === user?.email)
  const qs = clarifications.filter((q) => q.caseId === c.id && q.targetRole === 'police')

  return (
    <div className="max-w-4xl space-y-5">
      {back}
      <div>
        <div className="text-xs font-semibold tracking-wide text-teal-700">{c.id}</div>
        <h1 className="text-2xl font-bold">{c.title}</h1>
        <p className="text-sm text-slate-600">{c.type} case</p>
      </div>

      <Card title="Instructions for you">
        <p className="rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{c.instructions}</p>
        <p className="mt-2 text-xs text-slate-600">Write statements and reports for this case from Witness Statements and Investigation Reports in the menu.</p>
      </Card>

      <InvestigationPanel caseId={c.id} />

      <Card title="Case references">
        <p className="mb-2 text-sm text-slate-700">{c.summary}</p>
        <ul className="divide-y divide-slate-100 text-sm">
          {c.links.map((l) => (
            <li key={l.id} className="flex flex-wrap justify-between gap-2 py-2">
              <span><span className="font-semibold">{l.kind === 'FIR' ? 'FIR' : 'Court case'}:</span> {l.number} · {l.station || l.court}</span>
              <span className="text-slate-500">verified by {l.verifiedBy}</span>
            </li>
          ))}
        </ul>
      </Card>

      {(c.docs || []).some((d) => d.police) && (
        <Card title="Documents shared with you by counsel">
          <ul className="divide-y divide-slate-100">
            {c.docs.filter((d) => d.police).map((d) => (
              <li key={d.id} className="flex items-center gap-3 py-2.5 text-sm">
                <FileText size={16} className="shrink-0 text-[#B8913F]" />
                <button onClick={() => setViewing({ ...d, caseId: c.id, docId: d.id, kind: 'Shared by counsel' })} className="min-w-0 flex-1 break-all text-start underline-offset-2 hover:underline">{d.name} <span className="text-slate-500">v{d.v}</span></button>
                <span className="text-xs text-slate-500">{d.by} · {fmtDate(d.at)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <div className="mb-4"><ForensicPanel caseId={c.id} role="police" /></div>

      <Card title={`Your submissions for this case (${mine.length})`}>
        {mine.length === 0 ? <Empty>Nothing submitted yet.</Empty> : (
          <ul className="divide-y divide-slate-100">
            {mine.map((s) => (
              <li key={s.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0"><div className="font-semibold">{s.title}</div><div className="text-sm text-slate-600">{s.kind} · v{s.versions.length} · {fmt(s.updatedAt)}</div></div>
                <Badge status={s.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      {qs.length > 0 && (
        <Card title="Clarifications from the court">
          <ul className="space-y-2">
            {qs.map((q) => (
              <li key={q.id} className="flex flex-wrap items-start justify-between gap-2 text-sm">
                <span className="min-w-0">{q.question}</span><Badge status={q.status} />
              </li>
            ))}
          </ul>
        </Card>
      )}
      {viewing && <DocViewer doc={viewing} onClose={() => setViewing(null)} />}
    </div>
  )
}
