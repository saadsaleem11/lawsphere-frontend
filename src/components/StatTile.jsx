import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

// One number on a dashboard. Clicking it opens the page that lists those items.
export default function StatTile({ to, icon: Icon, tone = 'bg-[#F4E9CF] text-[#9C7A33]', n, label }) {
  const body = (
    <>
      {Icon && <span className={`mb-2 flex h-9 w-9 items-center justify-center rounded-lg ${tone}`}><Icon size={18} /></span>}
      <div className="text-2xl font-semibold">{n}</div>
      <div className="flex items-center justify-between gap-1 text-sm text-slate-600">
        <span>{label}</span>
        {to && <ChevronRight size={16} className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#9C7A33] rtl:rotate-180" />}
      </div>
    </>
  )
  const cls = 'group block rounded-xl border border-slate-200 bg-white p-4'
  if (!to) return <div className={cls}>{body}</div>
  if (to.startsWith('#')) {
    return <a href={to} onClick={(e) => { e.preventDefault(); document.getElementById(to.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }} className={`${cls} hover:border-[#C9A45C] hover:shadow-sm`}>{body}</a>
  }
  return <Link to={to} className={`${cls} hover:border-[#C9A45C] hover:shadow-sm`}>{body}</Link>
}
