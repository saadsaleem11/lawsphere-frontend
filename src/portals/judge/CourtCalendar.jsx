import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Printer } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import HearingCalendar from '../../components/HearingCalendar'
import { addDays, niceDate } from '../../utils/dates'

// The cause list for a chosen day (today by default), ready to print, and the month calendar of hearings.
export default function CourtCalendar() {
  const cf = useCaseFile()
  const cases = cf.judgeCases().filter((c) => ['Registered', 'Hearing'].includes(c.stage))
  const [day, setDay] = useState(addDays(0))
  const list = cases.filter((c) => c.nextHearing === day)
  const waiting = (c) =>
    cf.applicationsFor(c.id).filter((a) => a.status === 'Pending').length
    + cf.extensionsFor(c.id).filter((x) => x.status === 'Pending').length
    + cf.asksFor(c.id).filter((a) => a.status === 'Awaiting approval').length
  const chip = (d, label) => (
    <button key={label} onClick={() => setDay(d)} aria-pressed={day === d}
      className={`min-h-[38px] rounded-full border px-4 text-sm ${day === d ? 'border-[#0E1A2B] bg-[#0E1A2B] font-semibold text-[#E3C98F]' : 'border-slate-300 bg-white text-slate-700'}`}>{label}</button>
  )

  return (
    <div>
      <h1 className="text-2xl font-bold">Hearings &amp; Cause List</h1>
      <p className="mb-5 mt-1 text-sm text-slate-600">The cause list for any day, and every hearing fixed in your court.</p>
      <section className="print-area mb-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2 print:hidden">
          {chip(addDays(0), 'Today')}
          {chip(addDays(1), 'Tomorrow')}
          <input type="date" aria-label="Pick a day" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} className="h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-sm" />
          <button onClick={() => window.print()} disabled={!list.length} className="ms-auto inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold disabled:opacity-50"><Printer size={16} />Print cause list</button>
        </div>
        <h2 className="mb-1 font-semibold">{`Cause list: ${niceDate(day)}`}</h2>
        <p className="mb-3 text-xs text-slate-600">{cf.user?.name}</p>
        {list.length === 0 ? <p className="text-sm text-slate-600">No hearings listed for this day.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead><tr className="border-b border-slate-200 text-xs text-slate-600"><th className="py-2 text-start font-medium">#</th><th className="py-2 text-start font-medium">Court no.</th><th className="py-2 text-start font-medium">Case</th><th className="py-2 text-start font-medium">Counsel</th><th className="py-2 text-start font-medium print:hidden">Waiting for you</th></tr></thead>
              <tbody>
                {list.map((c, i) => (
                  <tr key={c.id} className="border-b border-slate-100 align-top">
                    <td className="py-2.5 pe-2">{i + 1}</td>
                    <td className="py-2.5 pe-2 whitespace-nowrap">{c.links.find((l) => l.kind === 'Court')?.number || '—'}</td>
                    <td className="py-2.5 pe-2"><Link to={`/judge/assigned/${c.id}`} className="font-medium hover:underline">{c.title}</Link><div className="text-xs text-slate-500">{c.type}</div></td>
                    <td className="py-2.5 pe-2">{c.lawyer?.name || 'State (prosecution)'}</td>
                    <td className="py-2.5 print:hidden">{waiting(c) ? <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">{`${waiting(c)} to decide`}</span> : <span className="text-xs text-slate-500">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <HearingCalendar cases={cases} linkFor={(c) => `/judge/assigned/${c.id}`} />
    </div>
  )
}
