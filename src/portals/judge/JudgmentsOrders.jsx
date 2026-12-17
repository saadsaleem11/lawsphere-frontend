import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Gavel, Search, Download, Plus, X } from 'lucide-react'
import { useJudgeData } from '../../context/JudgeDataContext'

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'
const input = 'w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'

const kindStyle = {
  Judgment: 'bg-emerald-50 text-emerald-800',
  Order: 'bg-indigo-50 text-indigo-800',
  'Interim order': 'bg-amber-50 text-amber-800',
}

const blank = { caseId: '', kind: 'Order', title: '', text: '' }

function download(o, c) {
  const body = [
    'LawSphere: court record',
    '',
    `${o.kind}: ${o.title}`,
    `Case: ${c ? `${c.number}, ${c.title}` : 'Unknown case'}`,
    `Date: ${o.date}`,
    '',
    o.text,
    '',
    'Demo record. Not an official court document.',
  ].join('\n')
  const url = URL.createObjectURL(new Blob([body], { type: 'text/plain' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${o.kind.replace(/\s+/g, '-')}-${c?.number || o.id}-${o.date}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

export default function JudgmentsOrders() {
  const { cases, orders, issueOrder } = useJudgeData()
  const [q, setQ] = useState('')
  const [kind, setKind] = useState('')
  const [caseId, setCaseId] = useState('')
  const [openId, setOpenId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(blank)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const caseOf = (id) => cases.find((c) => c.id === id)
  const live = cases.filter((c) => c.status !== 'Decided')

  const text = q.trim().toLowerCase()
  const shown = [...orders]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .filter((o) => !kind || o.kind === kind)
    .filter((o) => !caseId || o.caseId === Number(caseId))
    .filter((o) => !text || `${o.title} ${o.text} ${caseOf(o.caseId)?.number || ''}`.toLowerCase().includes(text))

  const counts = {
    Judgment: orders.filter((o) => o.kind === 'Judgment').length,
    Order: orders.filter((o) => o.kind === 'Order').length,
    'Interim order': orders.filter((o) => o.kind === 'Interim order').length,
  }

  function openForm() {
    setMsg('')
    setErr('')
    setForm({ ...blank, caseId: live[0] ? String(live[0].id) : '' })
    setShowForm(true)
  }

  function submit(e) {
    e.preventDefault()
    setMsg('')
    const target = caseOf(Number(form.caseId))
    if (!target) return setErr('Choose a case.')
    if (form.title.trim().length < 3) return setErr('Give the order a short title.')
    if (form.text.trim().length < 10) return setErr('Write the text of the order (at least 10 characters).')
    if (form.kind === 'Judgment' && !window.confirm(`Issuing a judgment closes ${target.number}. Continue?`)) return
    setErr('')
    issueOrder({ caseId: target.id, kind: form.kind, title: form.title.trim(), text: form.text.trim() })
    setShowForm(false)
    setForm(blank)
    setMsg(`${form.kind} recorded in ${target.number}.`)
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Judgments &amp; Orders</h1>
          <p className="text-sm text-slate-600">Everything you have issued, newest first.</p>
        </div>
        {!showForm && (
          <button onClick={openForm} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
            <Plus size={18} /> New order
          </button>
        )}
      </div>

      <div className="mb-4 grid grid-cols-3 gap-3">
        {Object.entries(counts).map(([k, n]) => (
          <div key={k} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-2xl font-bold text-teal-700">{n}</div>
            <div className="text-sm text-slate-600">{k === 'Judgment' ? 'Judgments' : `${k}s`}</div>
          </div>
        ))}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {showForm && (
        <form onSubmit={submit} noValidate className="mb-5 space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Issue an order or judgment</h2>
            <button type="button" aria-label="Close" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={18} /></button>
          </div>
          {live.length === 0 ? (
            <p className="text-sm text-slate-600">All your cases are decided. There is nothing open to issue an order in.</p>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-sm font-semibold">Case
                  <select className={`${input} h-11`} value={form.caseId} onChange={(e) => setForm({ ...form, caseId: e.target.value })}>
                    {live.map((c) => <option key={c.id} value={c.id}>{c.number} · {c.title}</option>)}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">Type
                  <select className={`${input} h-11`} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                    <option>Order</option>
                    <option>Interim order</option>
                    <option>Judgment</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">Title
                <input className={`${input} h-11`} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">Text
                <textarea className={`${input} min-h-[120px] py-2.5`} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
              </label>
              {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
              <button className="min-h-[44px] rounded-lg bg-[#0B2239] px-6 text-sm font-semibold text-white">Record</button>
            </>
          )}
        </form>
      )}

      <div className="mb-4 flex flex-col gap-3">
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search orders"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by title, text or case number"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <select aria-label="Type" className={field} value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">All types</option>
            <option>Judgment</option>
            <option>Order</option>
            <option>Interim order</option>
          </select>
          <select aria-label="Case" className={field} value={caseId} onChange={(e) => setCaseId(e.target.value)}>
            <option value="">All cases</option>
            {cases.map((c) => <option key={c.id} value={c.id}>{c.number}</option>)}
          </select>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Gavel size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No orders match</p>
          <p className="text-sm text-slate-600">Try different filters, or issue a new order.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((o) => {
            const c = caseOf(o.caseId)
            const expanded = openId === o.id
            return (
              <li key={o.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold">{o.title}</div>
                    <div className="text-sm text-slate-600">
                      {c ? <Link to={`/judge/assigned/${c.id}`} className="font-semibold text-teal-700 hover:underline">{c.number}</Link> : 'Unknown case'} · {o.date}
                    </div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${kindStyle[o.kind] || 'bg-slate-100 text-slate-700'}`}>{o.kind}</span>
                </div>
                <p className={`mt-2 whitespace-pre-wrap break-words text-sm text-slate-800 ${expanded ? '' : 'line-clamp-2'}`}>{o.text}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={() => setOpenId(expanded ? null : o.id)} className="min-h-[40px] rounded-lg px-3 text-sm font-semibold text-teal-700 hover:bg-slate-50">
                    {expanded ? 'Show less' : 'Read full text'}
                  </button>
                  <button onClick={() => download(o, c)} className="flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                    <Download size={16} /> Download .txt
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}