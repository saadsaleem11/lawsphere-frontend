import { useState } from 'react'
import { Megaphone, Plus, X } from 'lucide-react'
import { useAdminData, ROLES } from '../../context/AdminDataContext'
import { todayStr } from '../../utils/dates'

const AUDIENCES = ['All users', ...ROLES.filter((r) => r !== 'admin')]
const input = 'w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'
const blank = { title: '', body: '', audience: 'All users' }

export default function Announcements() {
  const { announcements, add, update, remove } = useAdminData()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(blank)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const sorted = [...announcements].sort((a, b) => Number(b.active) - Number(a.active) || b.date.localeCompare(a.date))
  const who = (a) => (a.audience === 'All users' ? 'All users' : `${a.audience.charAt(0).toUpperCase()}${a.audience.slice(1)} portal`)

  function submit(e) {
    e.preventDefault()
    setMsg('')
    if (form.title.trim().length < 3) return setErr('Give the announcement a short title.')
    if (form.body.trim().length < 10) return setErr('Write the message (at least 10 characters).')
    setErr('')
    add('announcements', { title: form.title.trim(), body: form.body.trim(), audience: form.audience, date: todayStr(), active: true }, 'Published announcement', form.title.trim())
    setForm(blank)
    setShowForm(false)
    setMsg(`“${form.title.trim()}” is now shown to ${form.audience === 'All users' ? 'all users' : `the ${form.audience} portal`}.`)
  }

  function toggle(a) {
    update('announcements', a.id, { active: !a.active }, a.active ? 'Hid announcement' : 'Published announcement', a.title)
    setMsg(`“${a.title}” ${a.active ? 'hidden' : 'shown again'}.`)
  }

  function del(a) {
    if (!window.confirm(`Delete “${a.title}”?`)) return
    remove('announcements', a.id, 'Deleted announcement', a.title)
    setMsg(`“${a.title}” deleted.`)
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Announcements</h1>
          <p className="text-sm text-slate-600">Platform-wide notices. Active ones appear as a banner at the top of the chosen portals.</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setMsg(''); setErr('') }} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
            <Plus size={18} /> New announcement
          </button>
        )}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {showForm && (
        <form onSubmit={submit} noValidate className="mb-5 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">New announcement</h2>
            <button type="button" aria-label="Close" onClick={() => setShowForm(false)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={18} /></button>
          </div>
          <label className={label}>Title
            <input className={`${input} h-11`} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={80} />
          </label>
          <label className={label}>Message
            <textarea className={`${input} min-h-[100px] py-2.5`} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} maxLength={300} />
          </label>
          <label className={label}>Show to
            <select className={`${input} h-11 capitalize`} value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
              {AUDIENCES.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
          {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
          <button className="min-h-[44px] rounded-lg bg-[#0B2239] px-6 text-sm font-semibold text-white">Publish</button>
        </form>
      )}

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Megaphone size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No announcements</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {sorted.map((a) => (
            <li key={a.id} className={`rounded-xl border bg-white p-5 ${a.active ? 'border-teal-200' : 'border-slate-200'}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{a.title}</div>
                  <div className="text-sm text-slate-600">{who(a)} · {a.date}</div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs ${a.active ? 'bg-teal-50 text-teal-800' : 'bg-slate-100 text-slate-600'}`}>{a.active ? 'Showing' : 'Hidden'}</span>
              </div>
              <p className="mt-2 text-sm text-slate-800">{a.body}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => toggle(a)} className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                  {a.active ? 'Hide' : 'Show again'}
                </button>
                <button onClick={() => del(a)} className="min-h-[40px] rounded-lg px-3 text-sm font-semibold text-red-700 hover:bg-red-50">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}