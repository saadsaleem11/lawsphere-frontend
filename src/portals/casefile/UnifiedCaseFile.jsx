import { useEffect, useState } from 'react'
import { FlaskConical, HelpCircle, CheckCircle2, Eye } from 'lucide-react'
import { useCaseFile, EXAM_TYPES, LAB_STAFF } from '../../context/CaseFileContext'
import { Badge, SourceTag, area, fmt, input, primary, secondary } from './ui'

const GROUPS = [
  { source: 'police', label: 'Police submissions' },
  { source: 'forensic', label: 'Forensic reports' },
  { source: 'lawyer', label: 'Lawyer submissions' },
]

// The judge's view of everything submitted against one LawSphere Case ID,
// grouped by who submitted it. The judge reviews; the system decides nothing.
export default function UnifiedCaseFile({ courtNo }) {
  const cf = useCaseFile()
  const c = cf.caseByCourtNo(courtNo)
  const [ask, setAsk] = useState(null) // submission or request
  const [q, setQ] = useState('')
  const [order, setOrder] = useState(false)
  const [o, setO] = useState({ exam: EXAM_TYPES[0], authority: '', code: '', item: '' })
  const [err, setErr] = useState('')

  useEffect(() => {
    if (c) cf.logView(c.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c?.id])

  if (!c) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-2 font-semibold">Unified case file</h2>
        <p className="text-sm text-slate-600">This court case is not linked to a LawSphere Case ID yet. The administrator links it after verifying the FIR and court numbers.</p>
      </section>
    )
  }

  const subs = cf.subsFor(c.id).filter((s) => s.status !== 'Draft')
  const reqs = cf.requests.filter((r) => r.caseId === c.id)
  const clar = cf.clarifications.filter((x) => x.caseId === c.id)

  function sendQuestion() {
    if (q.trim().length < 5) return setErr('Write the question.')
    cf.askClarification({
      caseId: c.id,
      targetRole: ask.source || 'forensic',
      submissionId: ask.versions ? ask.id : null,
      requestId: ask.versions ? ask.requestId : ask.id,
      question: q.trim(),
    })
    setAsk(null); setQ(''); setErr('')
  }

  function sendOrder() {
    if (!o.authority.trim()) return setErr('Enter the order or authority reference.')
    if (!o.code.trim() || !o.item.trim()) return setErr('Enter the evidence code and item.')
    cf.createRequest({ caseId: c.id, exam: o.exam, authority: o.authority.trim(), evidence: [{ code: o.code.trim(), item: o.item.trim() }], assignedTo: LAB_STAFF[0].email })
    setOrder(false); setO({ exam: EXAM_TYPES[0], authority: '', code: '', item: '' }); setErr('')
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Unified case file</h2>
        <span className="text-sm text-slate-600">{c.id}</span>
      </div>
      <p className="mb-4 text-sm text-slate-600">
        FIR: {cf.ref(c, 'FIR')} · Court: {cf.ref(c, 'Court')}. Material submitted by each role, for your review. The decision is yours; LawSphere does not assess admissibility.
      </p>

      {GROUPS.map((g) => {
        const list = subs.filter((s) => s.source === g.source)
        if (!list.length && g.source === 'lawyer') return null
        return (
          <div key={g.source} className="mb-5">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><SourceTag source={g.source} />{g.label} ({list.length})</h3>
            {list.length === 0 ? <p className="text-sm text-slate-600">Nothing submitted yet.</p> : (
              <ul className="space-y-2">
                {list.map((s) => {
                  const v = cf.latest(s)
                  return (
                    <li key={s.id} className="rounded-lg border border-slate-200 p-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold">{s.title}</div>
                          <div className="text-xs text-slate-600">{s.kind}{s.examType ? ` · ${s.examType}` : ''} · {s.by.name} · v{s.versions.length} · {fmt(s.updatedAt)}</div>
                        </div>
                        <Badge status={s.status} />
                      </div>
                      <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{v.body}</p>
                      {v.fileName && <div className="mt-1 text-xs text-slate-500">Attachment: {v.fileName}</div>}
                      {s.status !== 'Accepted' && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {s.status !== 'Under Review' && <button onClick={() => cf.setSubmissionStatus(s.id, 'Under Review')} className={secondary}><Eye size={16} />Mark under review</button>}
                          <button onClick={() => cf.setSubmissionStatus(s.id, 'Accepted')} className={secondary}><CheckCircle2 size={16} />Record as received</button>
                          <button onClick={() => { setAsk(s); setQ(''); setErr('') }} className={secondary}><HelpCircle size={16} />Ask clarification</button>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )
      })}

      <div className="mb-5">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><FlaskConical size={16} />Forensic examinations ({reqs.length})</h3>
        {reqs.length === 0 ? <p className="text-sm text-slate-600">No examinations ordered.</p> : (
          <ul className="space-y-2">
            {reqs.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 text-sm">
                <div className="min-w-0">
                  <div className="font-semibold">{r.id} · {r.exam}</div>
                  <div className="text-xs text-slate-600">Requested by {r.requestedBy.name} · {r.authority} · {r.evidence.map((e) => e.code).join(', ')}</div>
                </div>
                <Badge status={r.status} />
              </li>
            ))}
          </ul>
        )}
        {!order ? (
          <button onClick={() => { setOrder(true); setErr('') }} className={`${secondary} mt-3`}><FlaskConical size={16} />Order forensic examination</button>
        ) : (
          <div className="mt-3 grid gap-3 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
            <label className="text-sm">Examination<select className={`${input} mt-1`} value={o.exam} onChange={(e) => setO({ ...o, exam: e.target.value })}>{EXAM_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
            <label className="text-sm">Order / authority reference<input className={`${input} mt-1`} value={o.authority} onChange={(e) => setO({ ...o, authority: e.target.value })} placeholder={`Court order in ${courtNo}`} /></label>
            <label className="text-sm">Evidence code<input className={`${input} mt-1`} value={o.code} onChange={(e) => setO({ ...o, code: e.target.value })} placeholder="EV-2026-016" /></label>
            <label className="text-sm">Evidence item<input className={`${input} mt-1`} value={o.item} onChange={(e) => setO({ ...o, item: e.target.value })} placeholder="Fingerprint lifts from the door" /></label>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <button onClick={sendOrder} className={primary}>Send to forensic lab</button>
              <button onClick={() => setOrder(false)} className={secondary}>Cancel</button>
            </div>
          </div>
        )}
      </div>

      {ask && (
        <div className="mb-5 rounded-lg bg-amber-50 p-3">
          <p className="mb-2 text-sm font-semibold text-amber-900">Clarification about: {ask.title || `${ask.id} · ${ask.exam}`}</p>
          <textarea rows={3} className={area} value={q} onChange={(e) => setQ(e.target.value)} placeholder="What needs to be clarified?" />
          <div className="mt-2 flex flex-wrap gap-2">
            <button onClick={sendQuestion} className={primary}>Send request</button>
            <button onClick={() => setAsk(null)} className={secondary}>Cancel</button>
          </div>
        </div>
      )}
      {err && <p role="alert" className="mb-3 text-sm text-red-700">{err}</p>}

      <h3 className="mb-2 text-sm font-semibold">Clarifications ({clar.length})</h3>
      {clar.length === 0 ? <p className="text-sm text-slate-600">None.</p> : (
        <ul className="space-y-2">
          {clar.map((x) => (
            <li key={x.id} className="rounded-lg border border-slate-200 p-3 text-sm">
              <div className="flex flex-wrap justify-between gap-2"><span className="text-slate-600">To {x.targetRole} · {fmt(x.at)}</span><Badge status={x.status} /></div>
              <p className="mt-1">{x.question}</p>
              {x.reply && <p className="mt-1 text-slate-700"><span className="font-semibold">{x.repliedBy}:</span> {x.reply}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
