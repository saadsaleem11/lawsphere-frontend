import { Link } from 'react-router-dom'
import { ChevronRight, CheckCircle2 } from 'lucide-react'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

// The start page used by the police and forensic portals, in the same style as the lawyer's:
// a greeting, four numbers, what needs doing, and one side list.
// Pages themselves are reached from the sidebar, so this page has no shortcut buttons to them.
export default function WorkDashboard({ name, stats, todo, side, note }) {
  return (
    <div>
      <section className="mb-5 flex items-center gap-4 rounded-2xl bg-[#13203A] p-5 text-[#F5EFE3] md:p-6">
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-2xl text-[#F5EFE3]">{greeting()}, {name}</h1>
          <p className="mt-1 text-sm text-[#B8C2D3]">
            {todo.length ? <span className="font-semibold text-[#E3C98F]">{todo.length > 1 ? `${todo.length} things need your attention.` : '1 thing needs your attention.'}</span> : 'You are all caught up.'}
          </p>
        </div>
        <div className="hidden text-end sm:block">
          <div className="font-serif text-3xl text-[#E3C98F]">{new Date().getDate()}</div>
          <div className="text-xs text-[#B8C2D3]">{new Date().toLocaleDateString('en-GB', { weekday: 'short' })} · {new Date().toLocaleDateString('en-GB', { month: 'long' })}</div>
        </div>
      </section>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <span className={`mb-2 flex h-9 w-9 items-center justify-center rounded-lg ${s.tone}`}><s.icon size={18} /></span>
            <div className="text-2xl font-semibold">{s.n}</div>
            <div className="text-sm text-slate-600">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section>
          <h2 className="mb-2 font-semibold">Needs your attention</h2>
          {todo.length === 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600"><CheckCircle2 size={18} className="text-emerald-700" /> Nothing waiting. Well done.</div>
          ) : (
            <ul className="space-y-2">
              {todo.map((x) => (
                <li key={x.key || x.title}>
                  <Link to={x.to} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 hover:border-[#C9A45C]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4E9CF] text-[#9C7A33]"><x.icon size={18} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{x.title}</span>
                      {x.sub && <span className="block truncate text-xs text-slate-600">{x.sub}</span>}
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#9C7A33]">{x.act}<ChevronRight size={16} className="rtl:rotate-180" /></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        {side}
      </div>
      {note && <p className="mt-5 text-xs text-slate-600">{note}</p>}
    </div>
  )
}
