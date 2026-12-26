import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Send, Upload, FileText, Image as ImageIcon, Check, X, Plus, Info, Gavel, CalendarDays, ClipboardList, ScrollText } from 'lucide-react'
import { useCaseFile, STAGE_HINT, CASE_TYPES } from '../../context/CaseFileContext'
import CourtSelect from '../../components/CourtSelect'
import CaseTracker, { StageBadge } from '../../components/CaseTracker'
import Modal from '../../components/Modal'
import ForensicPanel from '../../components/ForensicPanel'
import ApplicationsPanel from '../../components/ApplicationsPanel'
import DocViewer from '../../components/DocViewer'
import PrintOrder from '../../components/PrintOrder'
import { fmt, fmtDate } from '../casefile/ui'
import { daysUntil } from '../../utils/dates'

const TABS = [['details', 'Details'], ['documents', 'Documents'], ['hearings', 'Hearings & orders'], ['applications', 'Applications'], ['forensic', 'Forensic'], ['timeline', 'Timeline']]
const sizeOf = (b) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)

function See({ ok, children }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${ok ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
      {ok ? <Check size={12} /> : <X size={12} />} {children}
    </span>
  )
}

// The court dropdown inside a plain form: keeps its own value and posts it under `name`.
function CourtPicker({ name, initial }) {
  const [v, setV] = useState(initial)
  return <><CourtSelect className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm" value={v} onChange={setV} /><input type="hidden" name={name} value={v} /></>
}

// One case file: its progress, documents (uploaded only here), hearings and history.
export default function LawyerCaseFile() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const cf = useCaseFile()
  const c = cf.caseById(id)
  const [upload, setUpload] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [file, setFile] = useState(null)
  const [share, setShare] = useState({ police: false, forensic: false })
  const [err, setErr] = useState('')
  const [notice, setNotice] = useState('')
  const [viewing, setViewing] = useState(null)

  if (!c || c.lawyer?.email !== cf.user?.email) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="font-semibold">This case is not in your list.</p>
        <Link to="/lawyer/cases" className="mt-2 inline-block text-sm font-semibold text-[#9C7A33] hover:underline">Back to My Cases</Link>
      </div>
    )
  }

  const tab = TABS.some(([k]) => k === params.get('tab')) ? params.get('tab') : 'details'
  const judgeSees = cf.stageOf(c) >= 2
  const courtNo = c.links.filter((l) => l.kind === 'Court').map((l) => l.number).join(', ')
  const fir = c.links.filter((l) => l.kind === 'FIR').map((l) => l.number).join(', ')
  const flash = (m) => { setNotice(m); setTimeout(() => setNotice(''), 3000) }

  function doUpload(e) {
    e.preventDefault()
    if (!file) return setErr('Choose a file first.')
    if (file.size > 20 * 1048576) return setErr('The file is larger than 20 MB.')
    const v = cf.uploadDoc(c.id, { name: file.name, size: sizeOf(file.size), ...share, file })
    setUpload(false); setFile(null); setShare({ police: false, forensic: false }); setErr('')
    flash(v > 1 ? `Saved as version ${v} of ${file.name}` : `${file.name} uploaded to this case`)
  }

  // The court needs the client's confirmed power of attorney before it takes the case.
  const poaMissing = !!c.client?.email && c.vakalat?.status !== 'Confirmed'
  function submit() {
    setConfirm(false)
    if (poaMissing) return flash('You cannot submit yet. The client must first confirm the power of attorney (see Details).')
    cf.submitToCourt(c.id)
    flash('Submitted. The case is now in the court registry’s filing queue.')
  }

  return (
    <div>
      <Link to="/lawyer/cases" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#9C7A33] hover:underline"><ArrowLeft size={16} className="rtl:rotate-180" />My Cases</Link>

      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs text-slate-600">{c.id} · {c.type}{courtNo ? ` · ${courtNo}` : ''}</div>
          <h1 className="text-2xl font-bold">{c.title}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span>{c.client?.name || 'No client'}</span>·<StageBadge stage={c.stage} /><span>{STAGE_HINT[c.stage]}</span>
          </div>
        </div>
        {c.stage === 'Draft' && (
          <div className="flex flex-col items-end gap-1">
            <button onClick={() => (poaMissing ? flash('You cannot submit yet. The client must first confirm the power of attorney (see Details).') : setConfirm(true))} aria-disabled={poaMissing} className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white ${poaMissing ? 'cursor-not-allowed bg-slate-400' : 'bg-teal-700 hover:bg-teal-800'}`}><Send size={16} />Submit to court</button>
            {poaMissing && <span className="text-xs text-slate-600">Waiting for the client to confirm the power of attorney</span>}
          </div>
        )}
      </div>

      <section className="mb-4 rounded-xl border border-slate-200 bg-white px-3 py-4">
        <CaseTracker c={c} />
      </section>

      {c.stage === 'Submitted' && (
        <p className="mb-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800"><Info size={16} className="mt-0.5 shrink-0" />The court registry is checking this case. When it is registered you get a court number and the judge’s name here and on the bell.</p>
      )}
      {notice && <p role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}

      <div className="mb-4 flex flex-wrap gap-2" role="tablist">
        {TABS.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setParams({ tab: k }, { replace: true })}
            className={`min-h-[40px] rounded-full border px-4 text-sm ${tab === k ? 'border-[#0E1A2B] bg-[#0E1A2B] font-semibold text-[#E3C98F]' : 'border-slate-300 bg-white text-slate-700'}`}>
            {l}{k === 'documents' ? ` (${c.docs.length})` : ''}
          </button>
        ))}
      </div>

      {tab === 'details' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 font-semibold">Case details</h2>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {[
                ['LawSphere Case ID', c.id], ['Client', c.client?.name || '—'], ['Case type', c.type], ['Court', c.court],
                ['Court number', courtNo || (c.stage === 'Submitted' ? 'Waiting for the registry' : 'Given when the case is registered')],
                ['Judge', c.judge?.name || 'Allocated at registration'], ['FIR number', fir || 'Not linked'], ['Came from', c.from],
              ].map(([k, v]) => <div key={k}><dt className="text-slate-500">{k}</dt><dd className="font-medium">{v}</dd></div>)}
            </dl>
            {c.summary && <p className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-700">{c.summary}</p>}
            {c.stage === 'Draft' && (
              <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); const court = fd.get('court'); if (!court) return flash('Choose the court first.'); cf.updateCaseInfo(c.id, { type: fd.get('type'), court }); flash('Case type and court saved.') }}
                key={`${c.type}-${c.court}`} className="mt-4 grid gap-2 border-t border-slate-100 pt-3 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
                <label className="block text-sm">Case type
                  <select name="type" defaultValue={c.type} className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm">{[...new Set([c.type, ...CASE_TYPES])].map((x) => <option key={x}>{x}</option>)}</select>
                </label>
                <label className="block text-sm">Court
                  <CourtPicker name="court" initial={c.court === 'To be decided' ? '' : c.court} />
                </label>
                <button className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Save</button>
              </form>
            )}
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 font-semibold">Who sees what</h2>
            <ul className="space-y-2.5 text-sm">
              <li className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3"><span><See ok>You</See></span><span className="text-slate-600">Everything in this case</span></li>
              <li className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3"><span><See ok={judgeSees}>Judge</See></span><span className="text-slate-600">{judgeSees ? 'All documents of this case' : 'Nothing until the case is registered'}</span></li>
              <li className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3"><span><See ok={c.docs.some((d) => d.police)}>Police</See></span><span className="text-slate-600">Only documents you share with police</span></li>
              <li className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3"><span><See ok={c.docs.some((d) => d.forensic)}>Forensic</See></span><span className="text-slate-600">Only documents you share with forensic</span></li>
              <li className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3"><span><See ok={false}>Client</See></span><span className="text-slate-600">Progress, hearings and timeline, never documents</span></li>
            </ul>
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
            <h2 className="mb-2 flex items-center gap-2 font-semibold"><ScrollText size={18} className="text-[#B8913F]" />Power of Attorney</h2>
            {!c.client?.email ? (
              <p className="text-sm text-slate-600">This client has no LawSphere account, so the power of attorney is signed on paper.</p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-700">
                  {c.vakalat?.status === 'Confirmed' ? `${c.client.name} confirmed that you represent them on ${fmtDate(c.vakalat.answeredAt)}.`
                    : c.vakalat?.status === 'Sent' ? `Sent to ${c.client.name} on ${fmtDate(c.vakalat.at)}. Waiting for them to confirm.`
                    : c.vakalat?.status === 'Declined' ? `${c.client.name} declined the power of attorney. Talk to them, then send it again.`
                    : `Send it to ${c.client.name}. They confirm in their portal that you represent them, and the judge sees it.`}
                </p>
                {(!c.vakalat || c.vakalat.status === 'Declined') && (
                  <button onClick={() => { cf.sendVakalat(c.id); flash(`Power of Attorney sent to ${c.client.name}.`) }} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white"><Send size={16} />Send to client</button>
                )}
                {c.vakalat?.status === 'Confirmed' && <See ok>Confirmed</See>}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'documents' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Documents of this case</h2>
            <button onClick={() => { setUpload(true); setErr('') }} className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"><Upload size={16} />Upload document</button>
          </div>
          {c.docs.length === 0 ? (
            <div className="rounded-lg bg-slate-50 p-6 text-center text-sm text-slate-600"><Upload size={26} className="mx-auto mb-2 text-slate-400" />No documents yet. Upload the first one for this case.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {c.docs.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4E9CF] text-[#9C7A33]">{/\.(jpe?g|png)$/i.test(d.name) ? <ImageIcon size={17} /> : <FileText size={17} />}</span>
                  <span className="min-w-[10rem] flex-1">
                    <button onClick={() => setViewing({ ...d, caseId: c.id, docId: d.id, kind: d.fromClient ? 'From client' : 'Case document' })} className="block break-all text-start text-sm font-medium underline-offset-2 hover:underline">{d.name} <span className="font-normal text-slate-500">v{d.v}</span></button>
                    <span className="block text-xs text-slate-500">{d.size} · {fmtDate(d.at)} · {d.by}</span>
                  </span>
                  <span className="flex flex-wrap items-center gap-1.5">
                    <See ok={judgeSees}>Judge</See>
                    {['police', 'forensic'].map((who) => (
                      <button key={who} onClick={() => cf.toggleShare(c.id, d.id, who)} aria-pressed={d[who]}
                        className={`inline-flex min-h-[32px] items-center gap-1 rounded-full border px-3 text-xs font-medium ${d[who] ? 'border-[#0E1A2B] bg-[#0E1A2B] text-[#E3C98F]' : 'border-slate-300 bg-white text-slate-700 hover:border-[#C9A45C]'}`}>
                        {d[who] ? <Check size={12} /> : <Plus size={12} />}{who === 'police' ? 'Police' : 'Forensic'}
                      </button>
                    ))}
                    <See ok={false}>Client</See>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-slate-500">Uploading a file with the same name saves it as a new version. Tap Police or Forensic to share a document with them.</p>
        </section>
      )}

      {tab === 'hearings' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-2 flex items-center gap-2 font-semibold"><CalendarDays size={18} className="text-[#B8913F]" />Next hearing</h2>
            {c.nextHearing ? (
              <>
                <div className="text-xl font-semibold">{new Date(`${c.nextHearing}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
                <div className="text-sm text-slate-600">{c.court}{c.judge ? ` · ${c.judge.name}` : ''}</div>
                {daysUntil(c.nextHearing) < 0 && <p className="mt-2 rounded-lg bg-red-50 p-2 text-xs font-semibold text-red-700">This date has passed. The court has not recorded the hearing or fixed a new date yet.</p>}
              </>
            ) : (
              <p className="text-sm text-slate-600">{cf.stageOf(c) < 2 ? 'The judge fixes hearing dates after the case is registered.' : 'No hearing fixed at the moment.'}</p>
            )}
            <p className="mt-3 text-xs text-slate-500">Dates are set by the court. Your client sees them in their portal.</p>
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-2 flex items-center gap-2 font-semibold"><Gavel size={18} className="text-[#B8913F]" />Orders and judgment</h2>
            {(c.orders || []).length === 0 ? <p className="text-sm text-slate-600">No orders yet.</p> : (
              <ul className="space-y-3">
                {c.orders.map((o) => (
                  <li key={o.id} className="rounded-lg bg-slate-50 p-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{o.title}</span><span className={`rounded-full px-2 py-0.5 text-xs ${o.kind === 'Judgment' ? 'bg-teal-50 text-teal-800' : 'bg-slate-100 text-slate-700'}`}>{o.kind}</span></div>
                    <p className="mt-1 text-slate-700">{o.text}</p>
                    <div className="mt-1 flex items-center justify-between gap-2"><span className="text-xs text-slate-500">{o.by} · {fmtDate(o.at)}</span><PrintOrder order={o} c={c} /></div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
            <h2 className="mb-2 flex items-center gap-2 font-semibold"><ClipboardList size={18} className="text-[#B8913F]" />What happened at each hearing</h2>
            {(c.hearingLog || []).length === 0 ? <p className="text-sm text-slate-600">The judge has not recorded a hearing yet.</p> : (
              <ul className="space-y-2">
                {c.hearingLog.map((x) => (
                  <li key={x.id} className="rounded-lg bg-slate-50 p-3 text-sm">
                    <div className="font-semibold">{fmtDate(x.date)}</div>
                    <p className="mt-1 text-slate-700">{x.text}</p>
                    {x.nextDate && <div className="mt-1 text-xs text-slate-500">{`Next date: ${fmtDate(x.nextDate)}`}</div>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {tab === 'applications' && <ApplicationsPanel caseId={c.id} />}

      {tab === 'forensic' && <ForensicPanel caseId={c.id} role="lawyer" />}

      {tab === 'timeline' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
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
      )}

      {viewing && <DocViewer doc={viewing} onClose={() => setViewing(null)} />}
      {upload && (
        <Modal title="Upload document" onClose={() => setUpload(false)}>
          <p className="mb-3 text-sm text-slate-600">To: {c.title}</p>
          <form onSubmit={doUpload} className="space-y-3" noValidate>
            <label className="block text-sm">File (PDF, Word or image, up to 20 MB)
              <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={(e) => { setFile(e.target.files?.[0] || null); setErr('') }} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2 text-sm" />
            </label>
            <fieldset>
              <legend className="mb-1 text-sm">Also share with</legend>
              {['police', 'forensic'].map((who) => (
                <label key={who} className="flex min-h-[40px] items-center gap-2 text-sm">
                  <input type="checkbox" checked={share[who]} onChange={(e) => setShare({ ...share, [who]: e.target.checked })} className="h-5 w-5 accent-[#0E1A2B]" />
                  {who === 'police' ? 'Police' : 'Forensic'}
                </label>
              ))}
            </fieldset>
            <p className="text-xs text-slate-500">The judge sees it once the case is registered. The client never sees documents.</p>
            {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setUpload(false)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Cancel</button>
              <button className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white"><Upload size={16} />Upload</button>
            </div>
          </form>
        </Modal>
      )}

      {confirm && (
        <Modal title="Submit to court?" onClose={() => setConfirm(false)}>
          <p className="text-sm text-slate-700">
            <b>{c.title}</b> goes to the court registry with <b>{c.docs.length} document{c.docs.length === 1 ? '' : 's'}</b>. The registry checks it, gives a court number and allocates a judge.
          </p>
          {c.docs.length === 0 && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">This case has no documents yet. Upload at least one first.</p>}
          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => setConfirm(false)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Cancel</button>
            {c.docs.length > 0 ? (
              <button onClick={submit} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white"><Send size={16} />Submit</button>
            ) : (
              <button onClick={() => { setConfirm(false); setParams({ tab: 'documents' }, { replace: true }); setUpload(true) }} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white"><Upload size={16} />Upload documents</button>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
