import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useJudgeData } from '../../context/JudgeDataContext'
import { fmt, niceDate, todayStr } from '../../utils/dates'

const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function CourtCalendar() {
  const { cases } = useJudgeData()
  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [sel, setSel] = useState(todayStr())
  const today = todayStr()

  const byDate = {}
  cases
    .filter((c) => c.status !== 'Decided' && c.nextHearing)
    .forEach((c) => {
      byDate[c.nextHearing] = [...(byDate[c.nextHearing] || []), c]
    })

  const y = cursor.getFullYear()
  const m = cursor.getMonth()
  const offset = (new Date(y, m, 1).getDay() + 6) % 7
  const total = new Date(y, m + 1, 0).getDate()
  const cells = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => fmt(new Date(y, m, i + 1)))]
  const monthCount = Object.keys(byDate).filter((d) => d.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`)).reduce((n, d) => n + byDate[d].length, 0)
  const day = byDate[sel] || []

  const move = (n) => setCursor(new Date(y, m + n, 1))
  const goToday = () => {
    const d = new Date()
    setCursor(new Date(d.getFullYear(), d.getMonth(), 1))
    setSel(today)
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Court Calendar</h1>
      <p className="mb-4 text-sm text-slate-600">Hearings fixed in your assigned cases.</p>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <section className="rounded-xl border border-slate-200 bg-white p-4 md:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-semibold">
              {cursor.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
              <span className="ms-2 text-sm font-normal text-slate-600">{monthCount} hearing{monthCount === 1 ? '' : 's'}</span>
            </h2>
            <div className="flex items-center gap-1">
              <button aria-label="Previous month" onClick={() => move(-1)} className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-slate-100"><ChevronLeft size={20} /></button>
              <button onClick={goToday} className="min-h-[44px] rounded-lg px-3 text-sm font-semibold text-teal-700 hover:bg-slate-100">Today</button>
              <button aria-label="Next month" onClick={() => move(1)} className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-slate-100"><ChevronRight size={20} /></button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-600">
            {WEEK.map((w) => <div key={w} className="py-1">{w}</div>)}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((ds, i) => {
              if (!ds) return <div key={`e${i}`} />
              const n = (byDate[ds] || []).length
              const isSel = ds === sel
              return (
                <button
                  key={ds}
                  onClick={() => setSel(ds)}
                  aria-label={`${niceDate(ds)}, ${n} hearing${n === 1 ? '' : 's'}`}
                  aria-pressed={isSel}
                  className={`flex min-h-[48px] flex-col items-center justify-center rounded-lg border text-sm ${
                    isSel ? 'border-[#0B2239] bg-[#0B2239] text-white' : ds === today ? 'border-teal-600 bg-white font-semibold text-teal-800' : 'border-transparent hover:bg-slate-50'
                  }`}
                >
                  {Number(ds.slice(8))}
                  {n > 0 && (
                    <span className={`mt-0.5 rounded-full px-1.5 text-[10px] font-semibold ${isSel ? 'bg-white text-[#0B2239]' : 'bg-teal-100 text-teal-900'}`}>{n}</span>
                  )}
                </button>
              )
            })}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold">Cause list</h2>
          <p className="mb-3 text-sm text-slate-600">{niceDate(sel)}</p>
          {day.length === 0 ? (
            <p className="text-sm text-slate-600">No hearings on this date.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {day.map((c) => (
                <li key={c.id} className="py-2.5 text-sm">
                  <Link to={`/judge/assigned/${c.id}`} className="font-semibold hover:underline">{c.title}</Link>
                  <div className="text-slate-600">{c.number} · {c.type}</div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}