import { Check } from 'lucide-react'
import { STAGES } from '../context/CaseFileContext'

const short = (iso) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '')

// The case's six steps, like a parcel tracker. The same tracker shows in the
// lawyer, client, admin and judge portals so everyone sees the same progress.
export default function CaseTracker({ c, compact = false }) {
  const k = STAGES.indexOf(c.stage || 'Draft')
  const closed = c.stage === 'Closed'

  if (compact) {
    return (
      <span className="mt-1.5 flex gap-1" role="img" aria-label={`Step ${k + 1} of ${STAGES.length}: ${c.stage}`}>
        {STAGES.map((s, i) => (
          <span key={s} className={`h-1.5 w-6 rounded-full ${i <= k ? 'bg-[#C9A45C]' : 'bg-slate-200'}`} />
        ))}
      </span>
    )
  }

  return (
    <ol className="flex overflow-x-auto pb-1" aria-label="Case progress">
      {STAGES.map((s, i) => {
        const done = i < k || (closed && i === k)
        const now = i === k && !closed
        return (
          <li key={s} aria-current={now ? 'step' : undefined} className="relative flex min-w-[76px] flex-1 flex-col items-center text-center">
            {i > 0 && <span className={`absolute end-1/2 top-[15px] h-0.5 w-full ${i <= k ? 'bg-[#C9A45C]' : 'bg-slate-200'}`} />}
            <span
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold ${
                done ? 'border-[#C9A45C] bg-[#C9A45C] text-white' : now ? 'border-[#C9A45C] bg-white text-[#9C7A33] ring-4 ring-[#C9A45C]/20' : 'border-slate-300 bg-white text-slate-500'
              }`}
            >
              {done ? <Check size={16} /> : i + 1}
            </span>
            <span className={`mt-1.5 text-xs ${now ? 'font-semibold text-slate-900' : done ? 'text-slate-700' : 'text-slate-500'}`}>{s}</span>
            <span className="text-[11px] text-slate-500">{short(c.stageDates?.[s])}</span>
            <span className="sr-only">{done ? '(done)' : now ? '(current step)' : '(upcoming)'}</span>
          </li>
        )
      })}
    </ol>
  )
}

const TONE = {
  Draft: 'bg-slate-100 text-slate-700',
  Submitted: 'bg-amber-50 text-amber-800',
  Registered: 'bg-indigo-50 text-indigo-800',
  Hearing: 'bg-[#F4E9CF] text-[#9C7A33]',
  Judgment: 'bg-teal-50 text-teal-800',
  Closed: 'bg-emerald-50 text-emerald-800',
}

export function StageBadge({ stage }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE[stage] || TONE.Draft}`}>{stage}</span>
}
