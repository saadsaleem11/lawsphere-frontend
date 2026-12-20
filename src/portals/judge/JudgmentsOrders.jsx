import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Gavel, Lock } from 'lucide-react'
import { useCaseFile } from '../../context/CaseFileContext'
import { fmtDate } from '../casefile/ui'
import PrintOrder from '../../components/PrintOrder'

// Every order and judgment this judge has recorded, newest first. New ones are written from the case page.
export default function JudgmentsOrders() {
  const cf = useCaseFile()
  const [kind, setKind] = useState('All')
  const all = cf.judgeCases().flatMap((c) => (c.orders || []).map((o) => ({ ...o, c }))).sort((a, b) => (b.at > a.at ? 1 : -1))
  const shown = kind === 'All' ? all : all.filter((o) => o.kind === kind)

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Orders &amp; Judgments</h1>
      <p className="mb-4 mt-1 text-sm text-slate-600">Recorded orders are locked. To issue a new one, open the case.</p>
      <div className="mb-4 flex flex-wrap gap-2">
        {['All', 'Order', 'Judgment'].map((k) => (
          <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={`min-h-[38px] rounded-full border px-4 text-sm ${kind === k ? 'border-[#0E1A2B] bg-[#0E1A2B] font-semibold text-[#E3C98F]' : 'border-slate-300 bg-white text-slate-700'}`}>
            {k === 'All' ? 'All' : `${k}s`} ({k === 'All' ? all.length : all.filter((o) => o.kind === k).length})
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center"><Gavel size={30} className="mx-auto mb-2 text-slate-400" /><p className="font-semibold">Nothing recorded yet</p></div>
      ) : (
        <ul className="space-y-3">
          {shown.map((o) => (
            <li key={o.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{o.title}</div>
                  <Link to={`/judge/assigned/${o.c.id}`} className="text-sm text-[#9C7A33] hover:underline">{o.c.title}</Link>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${o.kind === 'Judgment' ? 'bg-teal-50 text-teal-800' : 'bg-slate-100 text-slate-700'}`}><Lock size={11} />{o.kind}</span>
              </div>
              <p className="mt-2 text-sm text-slate-700">{o.text}</p>
              <div className="mt-2 flex items-center justify-between gap-2"><span className="text-xs text-slate-500">{fmtDate(o.at)}</span><PrintOrder order={o} c={o.c} /></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
