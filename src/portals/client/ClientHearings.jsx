import { Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { useClientData } from './useClientData'

const today = new Date().toISOString().slice(0, 10)
const DAY = 86400000

function when(date) {
  const d = Math.round((new Date(date) - new Date(today)) / DAY)
  if (d === 0) return 'Today'
  if (d === 1) return 'Tomorrow'
  return d > 0 ? `In ${d} days` : `${-d} day${d === -1 ? '' : 's'} ago`
}

export default function ClientHearings() {
  const { myCases, lawyerFor } = useClientData()
  const dated = myCases.filter((c) => c.nextHearing).sort((a, b) => a.nextHearing.localeCompare(b.nextHearing))
  const upcoming = dated.filter((c) => c.nextHearing >= today)
  const past = dated.filter((c) => c.nextHearing < today)

  const list = (items) => (
    <ul className="rounded-xl border border-slate-200 bg-white">
      {items.map((c) => (
        <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4 first:border-t-0">
          <div>
            <div className="font-semibold">{c.title}</div>
            <div className="text-sm text-slate-600">{c.court || 'Court to be confirmed'} · {lawyerFor(c)}</div>
          </div>
          <div className="text-end">
            <div className="font-semibold text-teal-700">{c.nextHearing}</div>
            <div className="text-sm text-slate-600">{when(c.nextHearing)}</div>
          </div>
        </li>
      ))}
    </ul>
  )

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold">Hearings</h1>
      <p className="mb-5 text-sm text-slate-600">Dates set by your lawyer. Ask them if a date changes.</p>

      {dated.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <CalendarDays size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No hearings scheduled</p>
          <p className="text-sm text-slate-600">Your lawyer will add hearing dates as they are fixed.</p>
          {myCases.length === 0 && (
            <Link to="/client/lawyers" className="mt-4 inline-block min-h-[44px] rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white">Find a lawyer</Link>
          )}
        </div>
      ) : (
        <>
          <h2 className="mb-2 font-semibold">Upcoming ({upcoming.length})</h2>
          {upcoming.length ? list(upcoming) : <p className="rounded-xl bg-white p-5 text-slate-600">No upcoming hearings.</p>}
          {past.length > 0 && (
            <>
              <h2 className="mb-2 mt-6 font-semibold">Past ({past.length})</h2>
              {list(past)}
            </>
          )}
        </>
      )}
    </div>
  )
}