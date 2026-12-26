import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Gavel, FileText, Image as ImageIcon, Lock, CheckCircle2, FlaskConical, ClipboardList } from 'lucide-react'
import { useCaseFile, STAGE_HINT } from '../../context/CaseFileContext'
import CaseTracker, { StageBadge } from '../../components/CaseTracker'
import UnifiedCaseFile from '../casefile/UnifiedCaseFile'
import CourtRequests from './CourtRequests'
import DocViewer from '../../components/DocViewer'
import Modal from '../../components/Modal'
import { fmt, fmtDate } from '../casefile/ui'
import { addDays, isOverdue } from '../../utils/dates'

const field = 'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm'

// The judge's one view of a case: progress, every document, police and forensic material,
// and the judicial actions (hearing dates, orders, judgment). Only the judge can do these.
export default function JudgeCaseDetail() {
  const { id } = useParams()
  const cf = useCaseFile()
  const c = cf.caseById(id)
  const [date, setDate] = useState('')
  const [dialog, setDialog] = useState(null) // 'Order' | 'Judgment' | 'close' | 'hearing'
  const [h, setH] = useState({ text: '', next: '', date: '' })
  const [anyway, setAnyway] = useState(false)
  const [viewing, setViewing] = useState(null)
  const [o, setO] = useState({ title: '', text: '' })
  const [err, setErr] = useState('')
  const [notice, setNotice] = useState('')

  // Keep the date box in step with the saved hearing date (it changes from hearings, adjournments and here).
  useEffect(() => { if (c) setDate(c.nextHearing && !isOverdue(c.nextHearing) ? c.nextHearing : addDays(14)) }, [c?.id, c?.nextHearing]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!c || c.judge?.email !== cf.user?.email) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="font-semibold">This case is not allocated to you.</p>
        <Link to="/judge/assigned" className="mt-2 inline-block text-sm font-semibold text-[#9C7A33] hover:underline">Back to My Cases</Link>
      </div>
    )
  }

  const courtNo = c.links.filter((l) => l.kind === 'Court').map((l) => l.number)[0] || ''
  const decided = ['Judgment', 'Closed'].includes(c.stage)
  const flash = (m) => { setNotice(m); setTimeout(() => setNotice(''), 3500) }
  // Work still open on this case: forensic examinations and police investigations.
  const openExams = (cf.requests || []).filter((r) => r.caseId === c.id && !['Completed', 'Cancelled'].includes(r.status))
  const openInv = cf.investigationsFor(c.id).filter((x) => !['Completed', 'Cancelled'].includes(x.status))
  const waitingAsks = cf.asksFor(c.id).filter((x) => ['Awaiting approval', 'Changes asked'].includes(x.status))
  const openWork = [...waitingAsks.map((x) => `${x.id} forensic request (${x.status})`), ...openExams.map((r) => `${r.id} ${r.exam} (${r.status})`), ...openInv.map((x) => `${x.id} police investigation (${x.status})`)]

  function saveDate(e) {
    e.preventDefault()
    if (!date) return
    cf.fixHearing(c.id, date)
    flash(`Next hearing fixed for ${fmtDate(date)}. The lawyer and client have been told.`)
  }
  function saveOrder(e) {
    e.preventDefault()
    if (o.title.trim().length < 3) return setErr('Give it a title.')
    if (o.text.trim().length < 10) return setErr('Write the order.')
    if (dialog === 'Judgment' && openWork.length && !anyway) return setErr('Some work is still open. Tick the box to deliver judgment anyway.')
    cf.recordOrder(c.id, { kind: dialog, title: o.title.trim(), text: o.text.trim() })
    flash(dialog === 'Judgment' ? 'Judgment delivered and recorded.' : 'Order recorded.')
    setDialog(null); setO({ title: '', text: '' }); setErr('')
  }

  function saveHearing(e) {
    e.preventDefault()
    if (h.text.trim().length < 10) return setErr('Write what happened at the hearing.')
    if (!h.date) return setErr('Give the date the hearing was held.')
    cf.recordHearing(c.id, { text: h.text, nextDate: h.next, date: h.date })
    flash(`Hearing recorded${h.next ? ` and the next date fixed for ${fmtDate(h.next)}` : ''}. The lawyer and client can see it.`)
    setDialog(null); setH({ text: '', next: '', date: '' }); setErr('')
  }
  const vak = c.vakalat?.status

  return (
    <div>
      <Link to="/judge/assigned" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#9C7A33] hover:underline"><ArrowLeft size={16} className="rtl:rotate-180" />My Cases</Link>
      <div className="mb-4">
        <div className="text-xs text-slate-600">{c.id} · {c.type}{courtNo ? ` · ${courtNo}` : ''} · {c.court}</div>
        <h1 className="text-2xl font-bold">{c.title}</h1>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600"><StageBadge stage={c.stage} /><span>{STAGE_HINT[c.stage]}</span></div>
      </div>

      <section className="mb-4 rounded-xl border border-slate-200 bg-white px-3 py-4"><CaseTracker c={c} /></section>
      <CourtRequests caseId={c.id} />
      {cf.asksFor(c.id).some((x) => x.status === 'Awaiting approval') && (
        <a href="#forensic-approvals" onClick={(e) => { e.preventDefault(); document.getElementById('forensic-approvals')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}
          className="mb-4 flex min-h-[48px] items-center gap-3 rounded-xl border-2 border-[#C9A45C] bg-[#FBF6EA] px-4 py-3 text-sm font-semibold">
          <FlaskConical size={18} className="shrink-0 text-[#9C7A33]" />
          <span className="flex-1">{`${cf.asksFor(c.id).filter((x) => x.status === 'Awaiting approval').length} forensic request awaiting your approval`}</span>
          <span className="text-[#9C7A33]">Review</span>
        </a>
      )}
      {notice && <p role="status" className="mb-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 size={16} />{notice}</p>}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 font-semibold">Parties and counsel</h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {[['Client / party', c.client?.name || '—'], ['Counsel', c.lawyer?.name || 'State (prosecution)'], ['Court number', courtNo || '—'], ['FIR', c.links.filter((l) => l.kind === 'FIR').map((l) => l.number).join(', ') || '—'], ...(c.lawyer && c.client ? [['Power of Attorney', vak === 'Confirmed' ? 'Confirmed by the client' : vak === 'Sent' ? 'Sent, waiting for the client' : vak === 'Declined' ? 'Declined by the client' : 'Not filed']] : [])].map(([k, v]) => (
                <div key={k}><dt className="text-slate-500">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
            {c.summary && <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-700">{c.summary}</p>}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-2 font-semibold">Documents filed by counsel ({c.docs.length})</h2>
            {c.docs.length === 0 ? <p className="text-sm text-slate-600">No documents filed by counsel.</p> : (
              <ul className="divide-y divide-slate-100">
                {c.docs.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 py-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4E9CF] text-[#9C7A33]">{/\.(jpe?g|png)$/i.test(d.name) ? <ImageIcon size={16} /> : <FileText size={16} />}</span>
                    <span className="min-w-0 flex-1"><button onClick={() => setViewing({ ...d, caseId: c.id, docId: d.id, kind: d.fromClient ? 'From client' : 'Filed by counsel' })} className="block break-all text-start text-sm font-medium underline-offset-2 hover:underline">{d.name} <span className="font-normal text-slate-500">v{d.v}</span></button><span className="block text-xs text-slate-500">{d.size} · {fmtDate(d.at)} · {d.by}</span></span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-xs text-slate-500">Tap a document to open it.</p>
          </section>

          {courtNo && <UnifiedCaseFile courtNo={courtNo} />}

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 font-semibold">Timeline</h2>
            <ol className="relative space-y-4 border-s-2 border-slate-100 ps-5">
              {(c.timeline || []).map((e) => (
                <li key={e.id} className="relative">
                  <span className={`absolute -start-[27px] top-1 h-3 w-3 rounded-full border-2 border-white ${e.role === 'judge' ? 'bg-indigo-500' : e.role === 'admin' ? 'bg-sky-500' : e.role === 'lawyer' ? 'bg-[#C9A45C]' : 'bg-slate-400'}`} />
                  <div className="text-sm font-medium">{e.text}</div>
                  <div className="text-xs text-slate-500">{e.who} · {fmt(e.at)}</div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-2 flex items-center gap-2 font-semibold"><CalendarDays size={18} className="text-[#B8913F]" />Next hearing</h2>
            {decided ? <p className="text-sm text-slate-600">The case is decided. No more hearings.</p> : (
              <form onSubmit={saveDate} className="space-y-2">
                <p className="text-sm">{c.nextHearing ? new Date(`${c.nextHearing}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Not fixed yet'}</p>
                {isOverdue(c.nextHearing) && <p className="rounded-lg bg-red-50 p-2 text-xs font-semibold text-red-700">This date has passed and the hearing is not recorded. Record it, or fix a new date.</p>}
                <label className="block text-sm">Fix or change the date<input type="date" className={`${field} mt-1`} value={date} min={addDays(0)} onChange={(e) => setDate(e.target.value)} /></label>
                <button className="min-h-[44px] w-full rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">Save date</button>
              </form>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-2 flex items-center gap-2 font-semibold"><ClipboardList size={18} className="text-[#B8913F]" />Hearing record</h2>
            {(c.hearingLog || []).length === 0 ? <p className="text-sm text-slate-600">Nothing recorded yet.</p> : (
              <ul className="mb-3 space-y-2">
                {c.hearingLog.map((x) => (
                  <li key={x.id} className="rounded-lg bg-slate-50 p-3 text-sm">
                    <div className="font-semibold">{fmtDate(x.date)}</div>
                    <p className="mt-1 text-slate-700">{x.text}</p>
                    {x.nextDate && <div className="mt-1 text-xs text-slate-500">{`Next date: ${fmtDate(x.nextDate)}`}</div>}
                  </li>
                ))}
              </ul>
            )}
            {!decided && cf.stageOf(c) >= 2 && (
              <button onClick={() => { setDialog('hearing'); setErr(''); setH({ text: '', next: addDays(14), date: c.nextHearing && c.nextHearing <= addDays(0) ? c.nextHearing : addDays(0) }) }} className="mt-1 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800">Record what happened at a hearing</button>
            )}
            <p className="mt-3 text-xs text-slate-500">The lawyer and the client can read this.</p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-2 flex items-center gap-2 font-semibold"><Gavel size={18} className="text-[#B8913F]" />Orders and judgment</h2>
            {(c.orders || []).length > 0 && (
              <ul className="mb-3 space-y-2">
                {c.orders.map((x) => (
                  <li key={x.id} className="rounded-lg bg-slate-50 p-3 text-sm">
                    <div className="flex items-center justify-between gap-2"><span className="font-semibold">{x.title}</span><span className="inline-flex items-center gap-1 text-xs text-slate-500"><Lock size={11} />{x.kind}</span></div>
                    <p className="mt-1 text-slate-700">{x.text}</p>
                    <div className="mt-1 text-xs text-slate-500">{fmtDate(x.at)}</div>
                  </li>
                ))}
              </ul>
            )}
            {!decided && (
              <div className="grid gap-2">
                <button onClick={() => { setDialog('Order'); setErr('') }} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800">Record an order</button>
                <button onClick={() => { setDialog('Judgment'); setErr(''); setAnyway(false); setO({ title: 'Judgment', text: '' }) }} className="min-h-[44px] rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">Deliver judgment</button>
              </div>
            )}
            {c.stage === 'Judgment' && (
              <button onClick={() => setDialog('close')} className="mt-2 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800">Close the case</button>
            )}
            <p className="mt-3 text-xs text-slate-500">Orders and judgments are locked once recorded. Only you can issue them.</p>
          </section>
        </aside>
      </div>

      {(dialog === 'Order' || dialog === 'Judgment') && (
        <Modal title={dialog === 'Judgment' ? 'Deliver judgment' : 'Record an order'} onClose={() => setDialog(null)} wide>
          <form onSubmit={saveOrder} className="space-y-3" noValidate>
            <label className="block text-sm">Title<input className={`${field} mt-1`} value={o.title} onChange={(e) => { setO({ ...o, title: e.target.value }); setErr('') }} placeholder={dialog === 'Judgment' ? 'Judgment' : 'e.g. Interim order on bail'} /></label>
            <label className="block text-sm">Text<textarea rows={5} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm" value={o.text} onChange={(e) => { setO({ ...o, text: e.target.value }); setErr('') }} /></label>
            {dialog === 'Judgment' && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Delivering judgment moves the case to Judgment and ends its hearings. It can’t be edited afterwards.</p>}
            {dialog === 'Judgment' && openWork.length > 0 && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                <p className="font-semibold">This work is still open:</p>
                <ul className="ms-5 list-disc">{openWork.map((w) => <li key={w}>{w}</li>)}</ul>
                <label className="mt-2 flex items-center gap-2"><input type="checkbox" checked={anyway} onChange={(e) => { setAnyway(e.target.checked); setErr('') }} />Deliver judgment anyway</label>
              </div>
            )}
            {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDialog(null)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Cancel</button>
              <button className="min-h-[44px] rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">{dialog === 'Judgment' ? 'Deliver judgment' : 'Record order'}</button>
            </div>
          </form>
        </Modal>
      )}
      {dialog === 'hearing' && (
        <Modal title="Record what happened at the hearing" onClose={() => setDialog(null)} wide>
          <form onSubmit={saveHearing} className="space-y-3" noValidate>
            <label className="block text-sm">Date the hearing was held<input type="date" className={`${field} mt-1`} value={h.date} max={addDays(0)} onChange={(e) => { setH({ ...h, date: e.target.value }); setErr('') }} /></label>
            <label className="block text-sm">What happened<textarea rows={4} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm" value={h.text} onChange={(e) => { setH({ ...h, text: e.target.value }); setErr('') }} placeholder="e.g. Both sides were present. The complainant’s statement was recorded." /></label>
            <label className="block text-sm">Next hearing date (leave empty if none)<input type="date" className={`${field} mt-1`} value={h.next} min={addDays(1)} onChange={(e) => setH({ ...h, next: e.target.value })} /></label>
            <p className="text-xs text-slate-500">Written in plain words for the client too. Formal decisions go in “Record an order”.</p>
            {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDialog(null)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Cancel</button>
              <button className="min-h-[44px] rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">Save</button>
            </div>
          </form>
        </Modal>
      )}
      {viewing && <DocViewer doc={viewing} onClose={() => setViewing(null)} />}
      {dialog === 'close' && (
        <Modal title="Close this case?" onClose={() => setDialog(null)}>
          <p className="text-sm text-slate-700">The case moves to Closed. The lawyer and client are told.</p>
          {openWork.length > 0 && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{`Still open: ${openWork.join('; ')}. Closing the case cancels them, and the lab and police are told.`}</p>}
          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => setDialog(null)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Cancel</button>
            <button onClick={() => { cf.closeCase(c.id); setDialog(null); flash('Case closed.') }} className="min-h-[44px] rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">Close case</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
