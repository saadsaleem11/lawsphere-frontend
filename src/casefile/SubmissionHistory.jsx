import { useState } from 'react'
import { useCaseFile } from '../../context/CaseFileContext'
import { Badge, Empty, PageHeader, fmt, input } from './ui'
import { SUB_STATUSES } from '../../context/CaseFileContext'

// Everything this user has submitted, with version count and current status.
export default function SubmissionHistory() {
  const { submissions, user, caseById } = useCaseFile()
  const [status, setStatus] = useState('')
  const mine = submissions
    .filter((s) => s.by.email === user?.email)
    .filter((s) => !status || s.status === status)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return (
    <div className="max-w-5xl">
      <PageHeader title="Submission History" sub="Every record you submitted, its current status and how many versions it has." />
      <div className="mb-4 max-w-xs">
        <select aria-label="Status" className={input} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {SUB_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {mine.length === 0 ? (
        <Empty>No submissions yet.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">Record</th><th className="p-3">Case</th><th className="p-3">Type</th>
                <th className="p-3">Versions</th><th className="p-3">Last update</th><th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {mine.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="p-3 font-medium">{s.title}{s.refNo && <div className="text-xs font-normal text-slate-500">{s.refNo}</div>}</td>
                  <td className="p-3">{s.caseId}<div className="text-xs text-slate-500">{caseById(s.caseId)?.title}</div></td>
                  <td className="p-3">{s.kind}</td>
                  <td className="p-3">{s.versions.length}</td>
                  <td className="p-3">{fmt(s.updatedAt)}</td>
                  <td className="p-3"><Badge status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
