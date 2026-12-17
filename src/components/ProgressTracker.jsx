import { Check } from 'lucide-react'
import { STAGES, stageIndex } from '../data/stages'

export default function ProgressTracker({ c }) {
  const current = stageIndex(c)
  const closed = c.status === 'Closed'

  return (
    <ol className="flex flex-col gap-3 md:flex-row md:gap-0">
      {STAGES.map((s, i) => {
        const done = i < current || (closed && i === current)
        const now = i === current && !closed
        return (
          <li
            key={s}
            aria-current={now ? 'step' : undefined}
            className="flex items-center gap-3 md:flex-1 md:flex-col md:gap-2 md:text-center"
          >
            <div className="flex items-center md:w-full">
              <span className={`hidden h-0.5 flex-1 md:block ${i === 0 ? 'bg-transparent' : i <= current ? 'bg-teal-600' : 'bg-slate-300'}`} />
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold ${
                  done
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : now
                      ? 'border-teal-700 bg-white text-teal-700 ring-4 ring-teal-100'
                      : 'border-slate-300 bg-white text-slate-600'
                }`}
              >
                {done ? <Check size={16} /> : i + 1}
              </span>
              <span className={`hidden h-0.5 flex-1 md:block ${i === STAGES.length - 1 ? 'bg-transparent' : i < current ? 'bg-teal-600' : 'bg-slate-300'}`} />
            </div>
            <span className={`text-sm ${now ? 'font-semibold text-slate-900' : 'text-slate-700'}`}>
              {s}
              <span className="sr-only">{done ? ' (completed)' : now ? ' (current stage)' : ' (upcoming)'}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}