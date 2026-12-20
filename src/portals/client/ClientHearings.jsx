import { Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import HearingCalendar from '../../components/HearingCalendar'

// Every hearing date in the client's cases. The court fixes the dates; this page only shows them.
export default function ClientHearings() {
  const { clientCases } = useCaseFile()
  const cases = clientCases()
  const dated = cases.filter((c) => c.nextHearing)

  return (
    <div className="max-w-5xl">
      <h1 className="font-serif text-3xl">Hearings</h1>
      <p className="mb-5 text-sm text-slate-600">Dates fixed by the court for your cases. Tap a highlighted day to see its hearing.</p>

      {dated.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <CalendarDays size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No hearings fixed yet</p>
          <p className="text-sm text-slate-600">The judge fixes a date after your case is registered. You will see it here and on the bell.</p>
          {cases.length === 0 && (
            <Link to="/client/lawyers" className="mt-4 inline-block min-h-[44px] rounded-lg bg-[#0E1A2B] px-5 py-3 text-sm font-semibold text-[#E3C98F]">Find a lawyer</Link>
          )}
        </div>
      ) : (
        <HearingCalendar cases={cases} linkFor={() => '/client/cases'} listTitle="Your upcoming hearings" />
      )}
    </div>
  )
}
