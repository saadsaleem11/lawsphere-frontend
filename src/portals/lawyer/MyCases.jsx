import { useState } from 'react'
import { useLawyerData } from '../../context/LawyerDataContext'
import { STAGES } from '../../data/stages'

const empty = { title: '', type: 'Criminal', court: '', status: 'In progress', clientId: '', nextHearing: '', stage: 'Filed', update: '' }
const statuses = ['In progress', 'Awaiting hearing', 'Closed']
const field = 'h-10 rounded-md border border-slate-300 bg-white px-3 text-sm'

export default function MyCases() {
  const { cases, clients, addCase, updateCase, deleteCase } = useLawyerData()
  const [form, setForm] = useState(null)
  const [filter, setFilter] = useState('')
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const clientName = (id) => clients.find((c) => c.id === id)?.name || 'Unassigned'
  const shown = cases.filter((c) => !filter || c.status === filter)

  function submit(e) {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Case title is required')
      return
    }
    const data = { ...form, title: form.title.trim(), clientId: form.clientId ? Number(form.clientId) : null }
    if (form.id) updateCase(data)
    else addCase(data)
    setForm(null)
    setError('')
  }

  function remove(c) {
    if (window.confirm(`Delete "${c.title}"?`)) deleteCase(c.id)
  }

  return (
    <div className="max-w-5xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My Cases</h1>
          <p className="text-slate-600">Create, update and manage criminal and civil cases.</p>
        </div>
        <button className="rounded-md bg-teal-800 px-5 py-2 font-semibold text-white" onClick={() => { setForm(empty); setError('') }}>
          New case
        </button>
      </div>

      {form && (
        <form onSubmit={submit} className="mb-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-5 sm:grid-cols-2">
          <h2 className="font-semibold sm:col-span-2">{form.id ? 'Edit case' : 'New case'}</h2>
          <input className={`${field} sm:col-span-2`} placeholder="Case title" value={form.title} onChange={set('title')} />
          <select className={field} value={form.type} onChange={set('type')}>
            <option>Criminal</option>
            <option>Civil</option>
          </select>
          <input className={field} placeholder="Court" value={form.court} onChange={set('court')} />
          <select className={field} value={form.status} onChange={set('status')}>
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className={field} value={form.clientId ?? ''} onChange={set('clientId')}>
            <option value="">No client</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
                    <label className="flex flex-col gap-1 text-sm text-slate-600">
            Progress stage (shown to the client)
            <select className={field} value={form.stage || 'Filed'} onChange={set('stage')}>
              {STAGES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-600 sm:col-span-2">
            Update for the client (optional)
            <textarea
              className="min-h-[72px] rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
              maxLength={300}
              value={form.update || ''}
              onChange={set('update')}
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-600 sm:col-span-2">
            Next hearing
            <input type="date" className={field} value={form.nextHearing} onChange={set('nextHearing')} />
          </label>
          {error && <div role="alert" className="rounded bg-red-50 p-2 text-sm text-red-800 sm:col-span-2">{error}</div>}
          <div className="flex gap-3 sm:col-span-2">
            <button className="rounded-md bg-teal-800 px-5 py-2 font-semibold text-white">Save</button>
            <button type="button" className="rounded-md border border-slate-300 px-5 py-2" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="mb-3">
        <select className={field} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-lg bg-white p-6 text-slate-600">No cases found.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">Case</th><th className="p-3">Type</th><th className="p-3">Client</th>
                <th className="p-3">Status</th><th className="p-3">Next hearing</th><th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.id} className="border-t border-slate-100">
                  <td className="p-3 font-semibold">{c.title}<div className="text-xs font-normal text-slate-600">{c.court}</div></td>
                  <td className="p-3">{c.type}</td>
                  <td className="p-3">{clientName(c.clientId)}</td>
                  <td className="p-3">{c.status}</td>
                  <td className="p-3">{c.nextHearing || '-'}</td>
                  <td className="whitespace-nowrap p-3">
                    <button className="mr-3 font-semibold text-teal-800" onClick={() => { setForm({ ...c, clientId: c.clientId ?? '' }); setError('') }}>Edit</button>
                    <button className="font-semibold text-red-700" onClick={() => remove(c)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}