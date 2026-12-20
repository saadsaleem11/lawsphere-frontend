import { useState } from 'react'
import { FilePen, Send } from 'lucide-react'
import { useCaseFile, APP_KINDS } from '../context/CaseFileContext'
import { Badge, fmtDate } from '../portals/casefile/ui'

const HINT = {
  Bail: 'Grounds for bail, e.g. time in custody, no previous record, surety offered.',
  Adjournment: 'Why the hearing should be moved, e.g. a witness is unavailable.',
  'Early hearing date': 'Why the case should be heard sooner.',
  Other: 'What you are asking the court for, and why.',
}

// Counsel files applications to the judge on one case and follows the decision.
// Filing is only possible once a judge is allocated.
export default function ApplicationsPanel({ caseId }) {
  const cf = useCaseFile()
  const c = cf.caseById(caseId)
  const [kind, setKind] = useState('Bail')
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const [flash, setFlash] = useState('')
  if (!c) return null

  const list = cf.applicationsFor(caseId)
  const closed = c.stage === 'Judgment' || c.stage === 'Closed'
  const kinds = c.type === 'Criminal' ? APP_KINDS : APP_KINDS.filter((k) => k !== 'Bail')
  const pick = kinds.includes(kind) ? kind : kinds[0]

  function file(e) {
    e.preventDefault()
    if (text.trim().length < 20) return setErr('Write the grounds (at least a sentence or two).')
    cf.fileApplication(caseId, { kind: pick, text })
    setText(''); setErr('')
    setFlash(`Application for ${pick.toLowerCase()} sent to ${c.judge.name}.`); setTimeout(() => setFlash(''), 4000)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 flex items-center gap-2 font-semibold"><FilePen size={18} className="text-[#B8913F]" />File an application</h2>
        {!c.judge ? <p className="text-sm text-slate-600">You can file applications once the case is registered and a judge is allocated.</p>
          : closed ? <p className="text-sm text-slate-600">The case is decided. No more applications.</p> : (
            <form onSubmit={file} className="space-y-3" noValidate>
              <label className="block text-sm font-medium">Type
                <select value={pick} onChange={(e) => setKind(e.target.value)} className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm">
                  {kinds.map((k) => <option key={k}>{k}</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium">Grounds
                <textarea rows={5} value={text} onChange={(e) => { setText(e.target.value); setErr('') }} placeholder={HINT[pick]} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm" />
              </label>
              {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
              {flash && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{flash}</p>}
              <button className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white"><Send size={16} />{`Send to ${c.judge.name}`}</button>
              <p className="text-xs text-slate-500">The judge allows or rejects it. The decision is recorded as an order, and your client is told.</p>
            </form>
          )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-semibold">{`Your applications (${list.length})`}</h2>
        {list.length === 0 ? <p className="text-sm text-slate-600">None filed yet.</p> : (
          <ul className="space-y-2">
            {list.map((a) => (
              <li key={a.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0"><div className="font-semibold">{a.kind}</div><div className="text-xs text-slate-600">{a.id} · {fmtDate(a.at)}</div></div>
                  <Badge status={a.status} />
                </div>
                <p className="mt-1 text-slate-700">{a.text}</p>
                {a.status !== 'Pending' && (
                  <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-slate-700">
                    {`${a.status === 'Allowed' ? 'Allowed' : 'Rejected'} on ${fmtDate(a.decidedAt)}`}{a.newDate ? `. New hearing date: ${fmtDate(a.newDate)}` : ''}{a.note ? `. ${a.note}` : ''}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
