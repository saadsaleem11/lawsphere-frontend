import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { useCaseFile, OFFICERS } from '../../context/CaseFileContext'
import { Card, Empty, PageHeader, area, fmt, input, primary, secondary } from '../casefile/ui'

const blank = { title: '', type: 'Criminal', summary: '', firNo: '', station: '', courtNo: '', court: '', officer: OFFICERS[0].email, instructions: '' }

// Create LawSphere Case IDs, link verified FIR / court numbers, and assign police officers.
export default function CaseLinking() {
  const cf = useCaseFile()
  const [creating, setCreating] = useState(false)
  const [f, setF] = useState(blank)
  const [err, setErr] = useState('')
  const [linkFor, setLinkFor] = useState(null)
  const [link, setLink] = useState({ kind: 'FIR', number: '', place: '' })
  const [assignFor, setAssignFor] = useState(null)
  const [asg, setAsg] = useState({ officer: '', instructions: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const year = new Date().getFullYear()

  function create() {
    if (f.title.trim().length < 3) return setErr('Enter the case title.')
    if (!f.instructions.trim()) return setErr('Write the instructions for the assigned officer.')
    cf.createCase({
      title: f.title.trim(), type: f.type, summary: f.summary.trim(), officer: f.officer, instructions: f.instructions.trim(),
      fir: f.firNo.trim() ? { number: f.firNo.trim(), station: f.station.trim(), year } : null,
      court: f.courtNo.trim() ? { number: f.courtNo.trim(), court: f.court.trim(), year } : null,
    })
    setCreating(false); setF(blank); setErr('')
  }

  function saveLink(caseId) {
    if (!link.number.trim()) return setErr('Enter the number.')
    cf.addLink(caseId, link.kind === 'FIR'
      ? { kind: 'FIR', number: link.number.trim(), station: link.place.trim(), year }
      : { kind: 'Court', number: link.number.trim(), court: link.place.trim(), year })
    setLinkFor(null); setLink({ kind: 'FIR', number: '', place: '' }); setErr('')
  }

  function saveAssign(caseId) {
    if (!asg.instructions.trim()) return setErr('Write the instructions.')
    cf.assign(caseId, asg.officer, asg.instructions.trim())
    setAssignFor(null); setErr('')
  }

  return (
    <div className="max-w-5xl space-y-5">
      <PageHeader title="Case Linking & Assignment" sub="Each case gets one LawSphere Case ID. FIR and court numbers are separate references, linked here after you verify them. Police see only cases assigned to them.">
        {!creating && <button onClick={() => { setCreating(true); setErr('') }} className={primary}><Plus size={16} />New case</button>}
      </PageHeader>

      {creating && (
        <Card title="Register a case">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm sm:col-span-2">Case title<input className={`${input} mt-1`} value={f.title} onChange={set('title')} placeholder="State v. …" /></label>
            <label className="text-sm">Type<select className={`${input} mt-1`} value={f.type} onChange={set('type')}><option>Criminal</option><option>Civil</option></select></label>
            <label className="text-sm">Assign to officer<select className={`${input} mt-1`} value={f.officer} onChange={set('officer')}>{OFFICERS.map((o) => <option key={o.email} value={o.email}>{o.name} · {o.station}</option>)}</select></label>
            <label className="text-sm sm:col-span-2">Summary<textarea rows={2} className={`${area} mt-1`} value={f.summary} onChange={set('summary')} /></label>
            <label className="text-sm">FIR number (if verified)<input className={`${input} mt-1`} value={f.firNo} onChange={set('firNo')} placeholder="FIR-130/2026" /></label>
            <label className="text-sm">Police station<input className={`${input} mt-1`} value={f.station} onChange={set('station')} placeholder="PS City, Rawalpindi" /></label>
            <label className="text-sm">Court case number (if filed)<input className={`${input} mt-1`} value={f.courtNo} onChange={set('courtNo')} placeholder="CR-2026-030" /></label>
            <label className="text-sm">Court<input className={`${input} mt-1`} value={f.court} onChange={set('court')} placeholder="Sessions Court, Rawalpindi" /></label>
            <label className="text-sm sm:col-span-2">Instructions for the officer<textarea rows={2} className={`${area} mt-1`} value={f.instructions} onChange={set('instructions')} placeholder="Submit witness statements and the investigation report." /></label>
          </div>
          {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={create} className={primary}>Create case and assign</button>
            <button onClick={() => { setCreating(false); setErr('') }} className={secondary}>Cancel</button>
          </div>
        </Card>
      )}

      {cf.cases.length === 0 ? <Empty>No cases yet.</Empty> : (
        <ul className="space-y-3">
          {cf.cases.map((c) => {
            const officer = OFFICERS.find((o) => o.email === c.officer)
            return (
              <li key={c.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold tracking-wide text-teal-700">{c.id}</div>
                    <div className="font-semibold">{c.title}</div>
                    <div className="text-sm text-slate-600">{c.type} · created {fmt(c.createdAt)} by {c.createdBy.name}</div>
                  </div>
                  <span className="text-sm">Assigned: <span className="font-semibold">{officer?.name || c.officer}</span></span>
                </div>

                <h3 className="mb-1 mt-4 text-sm font-semibold">Linked references</h3>
                {c.links.length === 0 ? <p className="text-sm text-slate-600">None yet.</p> : (
                  <ul className="divide-y divide-slate-100 text-sm">
                    {c.links.map((l) => (
                      <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                        <span><span className="font-semibold">{l.kind === 'FIR' ? 'FIR' : 'Court case'}</span> {l.number} · {l.station || l.court} <span className="text-slate-500">· verified by {l.verifiedBy}</span></span>
                        <button onClick={() => window.confirm(`Remove the link to ${l.number}?`) && cf.removeLink(c.id, l.id)} aria-label={`Remove ${l.number}`} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"><X size={16} /></button>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-1 text-xs text-slate-500">One FIR can lead to several court cases, and several FIRs can join one case: add each link separately.</p>

                {linkFor === c.id && (
                  <div className="mt-3 grid gap-3 rounded-lg bg-slate-50 p-3 sm:grid-cols-3">
                    <label className="text-sm">Type<select className={`${input} mt-1`} value={link.kind} onChange={(e) => setLink({ ...link, kind: e.target.value })}><option value="FIR">FIR</option><option value="Court">Court case</option></select></label>
                    <label className="text-sm">Number<input className={`${input} mt-1`} value={link.number} onChange={(e) => setLink({ ...link, number: e.target.value })} placeholder={link.kind === 'FIR' ? 'FIR-131/2026' : 'CR-2026-031'} /></label>
                    <label className="text-sm">{link.kind === 'FIR' ? 'Police station' : 'Court'}<input className={`${input} mt-1`} value={link.place} onChange={(e) => setLink({ ...link, place: e.target.value })} /></label>
                    <div className="flex flex-wrap gap-2 sm:col-span-3">
                      <button onClick={() => saveLink(c.id)} className={primary}>Link after verifying</button>
                      <button onClick={() => setLinkFor(null)} className={secondary}>Cancel</button>
                    </div>
                  </div>
                )}

                {assignFor === c.id && (
                  <div className="mt-3 grid gap-3 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
                    <label className="text-sm">Officer<select className={`${input} mt-1`} value={asg.officer} onChange={(e) => setAsg({ ...asg, officer: e.target.value })}>{OFFICERS.map((o) => <option key={o.email} value={o.email}>{o.name}</option>)}</select></label>
                    <label className="text-sm sm:col-span-2">Instructions<textarea rows={2} className={`${area} mt-1`} value={asg.instructions} onChange={(e) => setAsg({ ...asg, instructions: e.target.value })} /></label>
                    <div className="flex flex-wrap gap-2 sm:col-span-2">
                      <button onClick={() => saveAssign(c.id)} className={primary}>Save assignment</button>
                      <button onClick={() => setAssignFor(null)} className={secondary}>Cancel</button>
                    </div>
                  </div>
                )}

                {linkFor !== c.id && assignFor !== c.id && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => { setLinkFor(c.id); setAssignFor(null); setErr('') }} className={secondary}>Link FIR / court number</button>
                    <button onClick={() => { setAssignFor(c.id); setLinkFor(null); setAsg({ officer: c.officer, instructions: c.instructions }); setErr('') }} className={secondary}>Change assignment</button>
                  </div>
                )}
                {err && (linkFor === c.id || assignFor === c.id) && <p role="alert" className="mt-2 text-sm text-red-700">{err}</p>}
              </li>
            )
          })}
        </ul>
      )}

      <Card title="Recent case-file activity">
        <ul className="divide-y divide-slate-100 text-sm">
          {cf.audit.slice(0, 12).map((a) => (
            <li key={a.id} className="flex flex-wrap justify-between gap-2 py-2"><span>{a.action} · <span className="font-medium">{a.target}</span></span><span className="text-slate-500">{a.actor} · {fmt(a.at)}</span></li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
