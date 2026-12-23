import { useState } from 'react'
import { FlaskConical, Send, Scale, CheckCircle2, AlertTriangle, Truck } from 'lucide-react'
import { useCaseFile } from '../context/CaseFileContext'
import ForensicRequestForm from './ForensicRequestForm'

const fmt = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

const ASK_TONE = {
  'Awaiting approval': 'bg-amber-50 text-amber-800',
  'Changes asked': 'bg-orange-50 text-orange-800',
  Approved: 'bg-emerald-50 text-emerald-800',
  Rejected: 'bg-red-50 text-red-700',
}
const REQ_TONE = {
  'Awaiting police': 'bg-amber-50 text-amber-800',
  'Report submitted': 'bg-emerald-50 text-emerald-800',
  Completed: 'bg-emerald-50 text-emerald-800',
}
const Tag = ({ tone, children }) => <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${tone || 'bg-indigo-50 text-indigo-800'}`}>{children}</span>

// Forensic work on one case, as the lawyer or the investigating officer sees it.
// Lawyer: asks the court. Police: sends straight to the lab, or asks the court.
export default function ForensicPanel({ caseId, role }) {
  const cf = useCaseFile()
  const c = cf.caseById(caseId)
  const [form, setForm] = useState(null) // { mode, ask? }
  const [flash, setFlash] = useState('')
  if (!c) return null

  const me = cf.user?.email
  const asks = cf.asksFor(caseId).filter((a) => a.from.email === me)
  const askIds = asks.map((a) => a.id)
  const reqs = cf.requests.filter((r) => r.caseId === caseId && (role === 'police' ? true : askIds.includes(r.askId)))
  const reports = cf.submissions.filter((s) => s.caseId === caseId && s.source === 'forensic' && s.status !== 'Draft' && (role === 'police' ? reqs.some((r) => r.id === s.requestId) : s.sharedWithCounsel))
  const docs = role === 'lawyer' ? c.docs || [] : []
  const hasJudge = !!c.judge

  const done = (m) => { setForm(null); setFlash(m); setTimeout(() => setFlash(''), 4000) }
  function submit(data) {
    if (form.mode === 'send') {
      const id = cf.sendToForensic(caseId, data)
      done(`${id} sent to the forensic lab. The judge has been told.`)
    } else if (form.ask) {
      cf.resubmitForensic(form.ask.id, data)
      done('Sent to the judge again.')
    } else {
      const id = cf.askForensic(caseId, data)
      done(`${id} sent to the judge for approval.`)
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-semibold"><FlaskConical size={18} className="text-[#9C7A33]" /> Forensic examination</h2>
          <p className="text-xs text-slate-600">
            {role === 'police' ? 'Send seized evidence to the lab yourself, or ask the court when its permission is needed.' : 'Ask the court to order a forensic examination. The judge approves; you write the details.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {role === 'police' && (
            <button onClick={() => setForm({ mode: 'send' })} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0E1A2B] px-4 text-sm font-semibold text-[#E3C98F]">
              <Send size={16} /> Send to forensic
            </button>
          )}
          <button onClick={() => setForm({ mode: 'ask' })} disabled={!hasJudge} className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-sm font-semibold disabled:opacity-50 ${role === 'police' ? 'border border-slate-300 bg-white' : 'bg-[#0E1A2B] text-[#E3C98F]'}`}>
            <Scale size={16} /> Ask the court
          </button>
        </div>
      </div>
      {!hasJudge && <p className="mb-3 text-xs text-slate-600">Asking the court is possible once the case is registered and a judge is allocated.</p>}
      {flash && <p role="status" className="mb-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800"><CheckCircle2 size={16} /> {flash}</p>}

      {asks.length > 0 && (
        <>
          <h3 className="mb-2 mt-4 text-sm font-semibold">Your requests to the court</h3>
          <ul className="space-y-2">
            {asks.map((a) => (
              <li key={a.id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{a.id} · {a.exam}</div>
                    <div className="text-xs text-slate-600">{a.items.map((e) => e.code).join(', ')} · sent {fmt(a.at)}</div>
                  </div>
                  <Tag tone={ASK_TONE[a.status]}>{a.status}</Tag>
                </div>
                {a.note && (
                  <p className="mt-2 flex items-start gap-2 rounded-lg bg-[#FBF6EA] px-3 py-2 text-sm">
                    <AlertTriangle size={15} className="mt-0.5 shrink-0 text-[#9C7A33]" /><span><strong>Judge:</strong> {a.note}</span>
                  </p>
                )}
                {a.status === 'Changes asked' && (
                  <button onClick={() => setForm({ mode: 'ask', ask: a })} className="mt-2 min-h-[40px] rounded-lg border border-slate-300 px-3 text-sm font-semibold">Fix and send again</button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      <h3 className="mb-2 mt-4 text-sm font-semibold">At the forensic lab</h3>
      {reqs.length === 0 ? <p className="text-sm text-slate-600">{role === 'lawyer' ? 'Nothing at the lab for this case from your requests.' : 'Nothing at the lab for this case.'}</p> : (
        <ul className="space-y-2">
          {reqs.map((r) => (
            <li key={r.id} className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{r.id} · {r.exam}</div>
                  <div className="text-xs text-slate-600">{r.source === 'police' ? 'Police referral' : 'Court-approved'} · {r.evidence.map((e) => e.code).join(', ')} · due {fmt(`${r.due}T00:00:00`)}</div>
                </div>
                <Tag tone={REQ_TONE[r.status]}>{r.status}</Tag>
              </div>
              {role === 'police' && r.status === 'Awaiting police' && (
                <div className="mt-2 rounded-lg bg-amber-50 p-3 text-sm">
                  <p className="mb-2">The court ordered this examination. Collect {r.evidence.map((e) => e.code).join(', ')} and send them to the lab.</p>
                  <button onClick={() => { cf.dispatchToLab(r.id); setFlash(`Evidence for ${r.id} marked as sent to the lab.`) }} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0E1A2B] px-3 text-sm font-semibold text-[#E3C98F]">
                    <Truck size={16} /> Evidence sent to the lab
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <h3 className="mb-2 mt-4 text-sm font-semibold">Forensic reports</h3>
      {reports.length === 0 ? (
        <p className="text-sm text-slate-600">{role === 'lawyer' ? 'Reports appear here when the lab finishes your request, or when the court shares one with you.' : 'No report yet.'}</p>
      ) : (
        <ul className="space-y-2">
          {reports.map((s) => {
            const v = s.versions[s.versions.length - 1]
            return (
              <li key={s.id} className="rounded-lg border border-slate-200 p-3">
                <div className="text-sm font-semibold">{v.title || s.title}</div>
                <div className="text-xs text-slate-600">{s.by.name} · {fmt(v.at)}{s.requestId ? ` · ${s.requestId}` : ''}</div>
                {v.body && <p className="mt-1 text-sm text-slate-700">{v.body}</p>}
              </li>
            )
          })}
        </ul>
      )}

      {form && (
        <ForensicRequestForm
          mode={form.mode}
          caseTitle={c.title}
          docs={docs}
          initial={form.ask}
          onClose={() => setForm(null)}
          onSubmit={submit}
        />
      )}
    </section>
  )
}
