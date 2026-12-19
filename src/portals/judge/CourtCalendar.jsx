import { useCaseFile } from '../../context/CaseFileContext'
import HearingCalendar from '../../components/HearingCalendar'
import { daysUntil } from '../../utils/dates'
import { Link } from 'react-router-dom'

// Today's cause list and the month calendar of hearings in this court.
export default function CourtCalendar() {
  const cf = useCaseFile()
  const cases = cf.judgeCases().filter((c) => ['Registered', 'Hearing'].includes(c.stage))
  const today = cases.filter((c) => c.nextHearing && daysUntil(c.nextHearing) === 0)
  return (
    <div>
      <h1 className="text-2xl font-bold">Hearings &amp; Cause List</h1>
      <p className="mb-5 mt-1 text-sm text-slate-600">Today’s cause list, and every hearing fixed in your court.</p>
      <section className="mb-4 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-2 font-semibold">Today’s cause list</h2>
        {today.length === 0 ? <p className="text-sm text-slate-600">No hearings listed for today.</p> : (
          <ol className="list-decimal space-y-1.5 ps-5 text-sm">
            {today.map((c) => <li key={c.id}><Link to={`/judge/assigned/${c.id}`} className="font-medium hover:underline">{c.title}</Link> <span className="text-slate-600">· {c.links.find((l) => l.kind === 'Court')?.number}</span></li>)}
          </ol>
        )}
      </section>
      <HearingCalendar cases={cases} linkFor={(c) => `/judge/assigned/${c.id}`} />
    </div>
  )
}
