import { Link } from 'react-router-dom'
import { useCaseFile } from '../../context/CaseFileContext'
import { Empty, PageHeader, fmtDate } from '../casefile/ui'

export default function PoliceAssignedCases() {
  const { myCases, ref, subsFor, user, investigationsFor, requests } = useCaseFile()
  const cases = myCases()
  return (
    <div className="max-w-5xl">
      <PageHeader title="Assigned Cases" sub="Cases assigned or referred to you by an authorized user. Other cases are not visible to you." />
      {cases.length === 0 ? <Empty>No cases are assigned to you.</Empty> : (
        <ul className="grid gap-3 md:grid-cols-2">
          {cases.map((c) => {
            const mine = subsFor(c.id).filter((s) => s.by.email === user?.email)
            const orders = investigationsFor(c.id).filter((x) => x.officer === user?.email && ['Ordered', 'More asked'].includes(x.status)).length
            const toLab = requests.filter((r) => r.caseId === c.id && r.status === 'Awaiting police').length
            return (
              <li key={c.id}>
                <Link to={`/police/cases/${encodeURIComponent(c.id)}`} className="block h-full rounded-xl border border-slate-200 bg-white p-4 hover:border-teal-700">
                  <div className="text-xs font-semibold tracking-wide text-teal-700">{c.id}</div>
                  <div className="mt-1 font-semibold">{c.title}</div>
                  <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                    <div><dt className="text-slate-500">FIR</dt><dd>{ref(c, 'FIR')}</dd></div>
                    <div><dt className="text-slate-500">Court case</dt><dd>{ref(c, 'Court')}</dd></div>
                    <div><dt className="text-slate-500">Assigned</dt><dd>{fmtDate(c.createdAt)}</dd></div>
                    <div><dt className="text-slate-500">Your submissions</dt><dd>{mine.length}</dd></div>
                  </dl>
                  {(orders > 0 || toLab > 0) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {orders > 0 && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">{`Court-ordered investigation (${orders})`}</span>}
                      {toLab > 0 && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">{`Evidence to send to the lab (${toLab})`}</span>}
                    </div>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
