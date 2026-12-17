import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, MessageSquare } from 'lucide-react'
import ProgressTracker from '../../components/ProgressTracker'
import { STAGES, stageIndex } from '../../data/stages'
import { useClientData } from './useClientData'

const statusStyle = {
  'In progress': 'bg-teal-50 text-teal-800',
  'Awaiting hearing': 'bg-amber-50 text-amber-800',
  Closed: 'bg-slate-100 text-slate-700',
}

export default function ClientCases() {
  const { myCases, lawyerFor } = useClientData()
  const [filter, setFilter] = useState('active')

  const shown = myCases.filter((c) =>
    filter === 'all' ? true : filter === 'closed' ? c.status === 'Closed' : c.status !== 'Closed',
  )

  const tab = (key, label) => (
    <button
      type="button"
      aria-pressed={filter === key}
      onClick={() => setFilter(key)}
      className={`min-h-[40px] rounded-lg border px-4 text-sm ${
        filter === key ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">My Cases</h1>
      <p className="mb-4 text-sm text-slate-600">Follow each case from filing to judgment.</p>

      <div className="mb-4 flex gap-2">{tab('active', 'Active')}{tab('closed', 'Closed')}{tab('all', 'All')}</div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Briefcase size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">{myCases.length === 0 ? 'No cases yet' : 'No cases in this view'}</p>
          <p className="mb-4 text-sm text-slate-600">
            {myCases.length === 0 ? 'Once a lawyer accepts your request, your case appears here.' : 'Try another filter.'}
          </p>
          {myCases.length === 0 && (
            <Link to="/client/lawyers" className="inline-block min-h-[44px] rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white">Find a lawyer</Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {shown.map((c) => (
            <article key={c.id} className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold">{c.title}</h2>
                  <div className="text-sm text-slate-600">Stage {stageIndex(c) + 1} of {STAGES.length}</div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[c.status] || statusStyle.Closed}`}>{c.status}</span>
              </div>

              <div className="my-5">
                <ProgressTracker c={c} />
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm md:grid-cols-4">
                <div><dt className="text-slate-600">Type</dt><dd className="font-semibold">{c.type}</dd></div>
                <div><dt className="text-slate-600">Court</dt><dd className="font-semibold">{c.court || 'To be confirmed'}</dd></div>
                <div><dt className="text-slate-600">Lawyer</dt><dd className="font-semibold">{lawyerFor(c)}</dd></div>
                <div><dt className="text-slate-600">Next hearing</dt><dd className="font-semibold">{c.nextHearing || 'Not scheduled'}</dd></div>
              </dl>

              {c.update && (
                <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm">
                  <div className="mb-1 font-semibold">Latest update from your lawyer</div>
                  <p className="whitespace-pre-wrap break-words text-slate-800">{c.update}</p>
                </div>
              )}

              <Link to="/client/messages" className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                <MessageSquare size={16} /> Message your lawyer
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}