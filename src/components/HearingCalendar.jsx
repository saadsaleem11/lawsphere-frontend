import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { todayStr, daysUntil } from '../utils/dates'

const pad = (n) => String(n).padStart(2, '0')
const label = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

// Month calendar with the hearing days highlighted, and the list for the chosen day.
export default function HearingCalendar({ cases, linkFor, listTitle = 'Upcoming hearings' }) {
  const today = todayStr()
  const [ym, setYm] = useState(() => ({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 }))
  const [sel, setSel] = useState(null)

  const byDay = {}
  cases.filter((c) => c.nextHearing).forEach((c) => (byDay[c.nextHearing] = [...(byDay[c.nextHearing] || []), c]))
  const first = new Date(ym.y, ym.m, 1)
  const days = new Date(ym.y, ym.m + 1, 0).getDate()
  const offset = (first.getDay() + 6) % 7
  const key = (d) => `${ym.y}-${pad(ym.m + 1)}-${pad(d)}`
  const move = (n) => { const d = new Date(ym.y, ym.m + n, 1); setYm({ y: d.getFullYear(), m: d.getMonth() }); setSel(null) }

  const list = sel ? byDay[sel] || [] : cases.filter((c) => c.nextHearing && daysUntil(c.nextHearing) >= 0).sort((a, b) => a.nextHearing.localeCompare(b.nextHearing))

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <button onClick={() => move(-1)} aria-label="Previous month" className="rounded-lg p-2 hover:bg-slate-100"><ChevronLeft size={18} className="rtl:rotate-180" /></button>
          <span className="font-semibold">{first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</span>
          <button onClick={() => move(1)} aria-label="Next month" className="rounded-lg p-2 hover:bg-slate-100"><ChevronRight size={18} className="rtl:rotate-180" /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <span key={d} className="py-1 text-xs text-slate-500">{d}</span>)}
          {Array.from({ length: offset }, (_, i) => <span key={`e${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const k = key(i + 1)
            const has = byDay[k]
            return (
              <button
                key={k}
                onClick={() => setSel(sel === k ? null : k)}
                aria-pressed={sel === k}
                aria-label={`${label(k)}${has ? `, ${has.length} hearing${has.length > 1 ? 's' : ''}` : ''}`}
                className={`relative min-h-[42px] rounded-lg text-sm ${has ? 'bg-[#F4E9CF] font-semibold text-[#0E1A2B]' : 'text-slate-700 hover:bg-slate-50'} ${sel === k ? 'ring-2 ring-[#C9A45C]' : ''} ${k === today ? 'outline outline-1 outline-dashed outline-[#C9A45C]' : ''}`}
              >
                {i + 1}
                {has && <span className="absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#B8913F]" />}
              </button>
            )
          })}
        </div>
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="font-semibold">{sel ? label(sel) : listTitle}</h2>
          {sel && <button onClick={() => setSel(null)} className="text-sm font-semibold text-[#9C7A33] hover:underline">Show all</button>}
        </div>
        {list.length === 0 ? (
          <p className="text-sm text-slate-600">{sel ? 'No hearings on this day.' : 'No hearings fixed.'}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {list.map((c) => (
              <li key={c.id}>
                <Link to={linkFor(c)} className="flex items-center gap-3 py-3 hover:bg-[#FBF6EA]">
                  <span className="w-20 shrink-0 text-sm font-semibold text-[#9C7A33]">{label(c.nextHearing)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{c.title}</span>
                    <span className="block truncate text-xs text-slate-600">{c.court}{c.judge ? ` · ${c.judge.name}` : ''}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
