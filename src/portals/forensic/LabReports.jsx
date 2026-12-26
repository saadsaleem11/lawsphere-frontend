import { useState } from 'react'
import { FileText } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import { SubmissionCard, SubmissionEditor } from '../casefile/Submissions'
import { Badge, Empty, PageHeader, primary } from '../casefile/ui'

// Formal forensic reports, attached to the linked LawSphere Case ID and the examination request.
export default function LabReports() {
  const { myRequests, caseById, submissions, user } = useCaseFile()
  const reqs = myRequests()
  const [editing, setEditing] = useState(null) // { req, sub? }
  const mine = submissions.filter((s) => s.kind === 'Forensic report' && s.by.email === user?.email)

  return (
    <div className="max-w-5xl space-y-5">
      <PageHeader title="Forensic Reports" sub="One or more reports per case: DNA, fingerprints, post-mortem, documents or digital. Each report stays linked to its request and case." />

      {editing && (
        <SubmissionEditor
          kind="Forensic report"
          cases={[caseById(editing.req.caseId)]}
          initial={editing.sub || null}
          extra={{ requestId: editing.req.id, examType: editing.req.exam }}
          onClose={() => setEditing(null)}
        />
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-semibold">Write a report for a request</h2>
        {reqs.length === 0 ? <Empty>No requests assigned to you.</Empty> : (
          <ul className="divide-y divide-slate-100">
            {reqs.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0"><div className="font-semibold">{r.id} · {r.exam}</div><div className="text-sm text-slate-600">{r.caseId} · {caseById(r.caseId)?.title}</div></div>
                <div className="flex items-center gap-2">
                  <Badge status={r.status} />
                  {(() => {
                    // A report needs the evidence in the lab first, and none once the request is closed.
                    const why = ['Completed', 'Cancelled'].includes(r.status) ? 'This request is closed' : ['Awaiting police', 'Assigned'].includes(r.status) && !r.evidence.some((e) => e.received) ? 'Receive the evidence first' : ''
                    return <button onClick={() => setEditing({ req: r })} disabled={!!why} title={why || undefined} className={`${primary} disabled:cursor-not-allowed disabled:opacity-50`}><FileText size={16} />{why || 'New report'}</button>
                  })()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <h2 className="font-semibold">Your reports ({mine.length})</h2>
      {mine.length === 0 ? <Empty>No reports yet.</Empty> : (
        <ul className="space-y-3">
          {mine.map((s) => (
            <SubmissionCard
              key={s.id}
              s={s}
              caseTitle={caseById(s.caseId)?.title}
              onEdit={(sub) => setEditing({ req: reqs.find((r) => r.id === sub.requestId) || { id: sub.requestId, caseId: sub.caseId, exam: sub.examType }, sub })}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
