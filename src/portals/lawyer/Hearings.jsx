import { useLawyerData } from '../../context/LawyerDataContext'

const today = new Date().toISOString().slice(0, 10)

function HearingRow({ c, clientName, onChange }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4 first:border-t-0">
      <div>
        <div className="font-semibold">{c.title}</div>
        <div className="text-sm text-slate-600">{c.court || 'Court not set'} · {clientName}</div>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-600">
        Date
        <input
          type="date"
          value={c.nextHearing}
          onChange={(e) => onChange({ ...c, nextHearing: e.target.value })}
          className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm"
        />
      </label>
    </li>
  )
}

export default function Hearings() {
  const { cases, clients, updateCase } = useLawyerData()
  const clientName = (id) => clients.find((c) => c.id === id)?.name || 'Unassigned'

  const withDate = cases.filter((c) => c.nextHearing).sort((a, b) => a.nextHearing.localeCompare(b.nextHearing))
  const upcoming = withDate.filter((c) => c.nextHearing >= today)
  const past = withDate.filter((c) => c.nextHearing < today)
  const noDate = cases.filter((c) => !c.nextHearing)

  const list = (items) => (
    <ul className="rounded-lg border border-slate-200 bg-white">
      {items.map((c) => (
        <HearingRow key={c.id} c={c} clientName={clientName(c.clientId)} onChange={updateCase} />
      ))}
    </ul>
  )

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Hearings &amp; Calendar</h1>
      <p className="mb-6 text-slate-600">Manage hearing dates and legal deadlines. Dates come from your cases.</p>

      <h2 className="mb-2 font-semibold">Upcoming ({upcoming.length})</h2>
      {upcoming.length ? list(upcoming) : <p className="rounded-lg bg-white p-5 text-slate-600">No upcoming hearings.</p>}

      {past.length > 0 && (
        <>
          <h2 className="mb-2 mt-6 font-semibold">Past ({past.length})</h2>
          {list(past)}
        </>
      )}

      {noDate.length > 0 && (
        <>
          <h2 className="mb-2 mt-6 font-semibold">No hearing date set ({noDate.length})</h2>
          {list(noDate)}
        </>
      )}
    </div>
  )
}