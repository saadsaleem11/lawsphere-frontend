import { useCaseFile } from '../../context/CaseFileContext'
import HearingCalendar from '../../components/HearingCalendar'

// All hearings of the lawyer's cases. The dates are fixed by the court.
export default function Hearings() {
  const cf = useCaseFile()
  return (
    <div>
      <h1 className="text-2xl font-bold">Hearings</h1>
      <p className="mb-5 mt-1 text-sm text-slate-600">Tap a highlighted day to see its hearings. The court fixes the dates.</p>
      <HearingCalendar cases={cf.lawyerCases()} linkFor={(c) => `/lawyer/cases/${c.id}?tab=hearings`} />
    </div>
  )
}
