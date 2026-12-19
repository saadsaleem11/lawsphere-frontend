import { useState } from 'react'
import { Reply } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import { Badge, Empty, PageHeader, area, fmt, primary } from './ui'

// Questions from the court about a submission or examination, and the reply.
export default function Clarifications({ role }) {
  const { clarifications, submissions, requests, caseById, answerClarification, myCases, myRequests } = useCaseFile()
  const [replyFor, setReplyFor] = useState(null)
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const myCaseIds = role === 'police' ? myCases().map((c) => c.id) : myRequests().map((r) => r.caseId)
  const list = clarifications
    .filter((c) => c.targetRole === role && myCaseIds.includes(c.caseId))
    .sort((a, b) => (a.status === b.status ? b.at.localeCompare(a.at) : a.status === 'Open' ? -1 : 1))

  function send(id) {
    if (text.trim().length < 5) return setErr('Write a reply.')
    answerClarification(id, text.trim())
    setReplyFor(null)
    setText('')
    setErr('')
  }

  return (
    <div className="max-w-4xl">
      <PageHeader title="Clarification Requests" sub="Questions from the court about your submissions. Reply here, and if the record itself needs a correction, submit a new version of it." />
      {list.length === 0 ? (
        <Empty>No clarification requests.</Empty>
      ) : (
        <ul className="space-y-3">
          {list.map((c) => {
            const sub = submissions.find((s) => s.id === c.submissionId)
            const req = requests.find((r) => r.id === c.requestId)
            return (
              <li key={c.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 text-sm text-slate-600">
                    {c.caseId} · {caseById(c.caseId)?.title}
                    <div>About: {sub ? sub.title : req ? `${req.id} · ${req.exam}` : 'the case'}</div>
                  </div>
                  <Badge status={c.status} />
                </div>
                <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                  <span className="font-semibold">{c.from.name}:</span> {c.question}
                  <span className="mt-1 block text-xs text-amber-800">{fmt(c.at)}</span>
                </p>
                {c.status === 'Answered' && (
                  <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm">
                    <span className="font-semibold">{c.repliedBy}:</span> {c.reply}
                    <span className="mt-1 block text-xs text-slate-500">{fmt(c.repliedAt)}</span>
                  </p>
                )}
                {c.status === 'Open' && (replyFor === c.id ? (
                  <div className="mt-3 space-y-2">
                    <textarea rows={3} className={area} value={text} onChange={(e) => setText(e.target.value)} placeholder="Your reply to the court" />
                    {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
                    <button onClick={() => send(c.id)} className={primary}>Send reply</button>
                  </div>
                ) : (
                  <button onClick={() => { setReplyFor(c.id); setText(''); setErr('') }} className={`${primary} mt-3`}>
                    <Reply size={16} />Reply
                  </button>
                ))}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
