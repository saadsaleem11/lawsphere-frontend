import { useState } from 'react'
import { ShieldAlert, Send } from 'lucide-react'
import { useCaseFile } from '../context/CaseFileContext'
import { Badge, fmtDate } from '../portals/casefile/ui'
import MoreTime from './MoreTime'

// The investigating officer's view of investigations the court ordered on one case.
// The officer writes the report here; it goes straight to the judge.
export default function InvestigationPanel({ caseId }) {
  const cf = useCaseFile()
  const list = cf.investigationsFor(caseId).filter((x) => x.officer === cf.user?.email)
  const [writing, setWriting] = useState(null)
  const [text, setText] = useState('')
  const [file, setFile] = useState('')
  const [err, setErr] = useState('')
  const [flash, setFlash] = useState('')
  if (!list.length) return null

  function send(e) {
    e.preventDefault()
    if (text.trim().length < 20) return setErr('Write the report (at least a few lines).')
    cf.submitInvestigationReport(writing, { text, fileName: file })
    setWriting(null); setText(''); setFile(''); setErr('')
    setFlash('Report sent to the judge.'); setTimeout(() => setFlash(''), 4000)
  }

  return (
    <section id="court-investigation" className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-3 flex items-center gap-2 font-semibold"><ShieldAlert size={18} className="text-[#B8913F]" />Investigation ordered by the court</h2>
      {flash && <p role="status" className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{flash}</p>}
      <ul className="space-y-3">
        {list.map((x) => {
          const open = x.status === 'Ordered' || x.status === 'More asked'
          return (
            <li key={x.id} className={`rounded-lg p-4 text-sm ${open ? 'border-2 border-[#C9A45C] bg-[#FBF6EA]' : 'border border-slate-200'}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold">{x.id} · due {fmtDate(x.due)}</div>
                  <div className="text-xs text-slate-600">{x.by.name} · {fmtDate(x.at)}</div>
                </div>
                <Badge status={x.status} />
              </div>
              <p className="mt-2"><span className="font-semibold">The court wants: </span>{x.instruction}</p>
              {x.status === 'More asked' && x.note && <p className="mt-1 rounded-lg bg-amber-50 px-3 py-2 text-amber-900"><span className="font-semibold">The court asks for more: </span>{x.note}</p>}
              {x.reports.length > 0 && <p className="mt-1 text-xs text-slate-600">{`${x.reports.length} report${x.reports.length > 1 ? 's' : ''} sent. Last on ${fmtDate(x.reports[x.reports.length - 1].at)}.`}</p>}

              {open && writing !== x.id && (
                <div className="mt-3 flex flex-wrap items-start gap-2">
                  <button onClick={() => { setWriting(x.id); setText(''); setFile(''); setErr('') }} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0E1A2B] px-3 text-sm font-semibold text-[#E3C98F]"><Send size={16} />Write the report</button>
                  <MoreTime kind="investigation" target={x} caseId={caseId} />
                </div>
              )}
              {writing === x.id && (
                <form onSubmit={send} className="mt-3 space-y-2" noValidate>
                  <label className="block text-sm font-medium">What did the investigation find?
                    <textarea rows={5} value={text} onChange={(e) => { setText(e.target.value); setErr('') }} className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm" />
                  </label>
                  <label className="block text-sm font-medium">Attach a file (optional)
                    <input type="file" onChange={(e) => setFile(e.target.files?.[0]?.name || '')} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2 text-sm" />
                  </label>
                  {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
                  <div className="flex flex-wrap gap-2">
                    <button className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#0E1A2B] px-4 text-sm font-semibold text-[#E3C98F]"><Send size={16} />Send to judge</button>
                    <button type="button" onClick={() => setWriting(null)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Cancel</button>
                  </div>
                </form>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
