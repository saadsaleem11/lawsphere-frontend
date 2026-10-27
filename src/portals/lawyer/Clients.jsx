import { useState } from 'react'
import { useLawyerData } from '../../context/LawyerDataContext'

const empty = { name: '', phone: '', email: '' }
const field = 'h-10 rounded-md border border-slate-300 bg-white px-3 text-sm'

export default function Clients() {
  const { clients, cases, addClient, updateClient, deleteClient } = useLawyerData()
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const caseCount = (id) => cases.filter((c) => c.clientId === id).length

  function submit(e) {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('Client name is required')
      return
    }
    const data = { ...form, name: form.name.trim() }
    if (form.id) updateClient(data)
    else addClient(data)
    setForm(null)
    setError('')
  }

  function remove(c) {
    const n = caseCount(c.id)
    const note = n ? ` Their ${n} linked case(s) will become unassigned.` : ''
    if (window.confirm(`Delete ${c.name}?${note}`)) deleteClient(c.id)
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Clients</h1>
          <p className="text-slate-600">Manage client profiles and linked cases.</p>
        </div>
        <button className="rounded-md bg-teal-800 px-5 py-2 font-semibold text-white" onClick={() => { setForm(empty); setError('') }}>
          New client
        </button>
      </div>

      {form && (
        <form onSubmit={submit} className="mb-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-5 sm:grid-cols-2">
          <h2 className="font-semibold sm:col-span-2">{form.id ? 'Edit client' : 'New client'}</h2>
          <input className={`${field} sm:col-span-2`} placeholder="Full name" value={form.name} onChange={set('name')} />
          <input className={field} placeholder="Phone" value={form.phone} onChange={set('phone')} />
          <input className={field} placeholder="Email" value={form.email} onChange={set('email')} />
          {error && <div role="alert" className="rounded bg-red-50 p-2 text-sm text-red-800 sm:col-span-2">{error}</div>}
          <div className="flex gap-3 sm:col-span-2">
            <button className="rounded-md bg-teal-800 px-5 py-2 font-semibold text-white">Save</button>
            <button type="button" className="rounded-md border border-slate-300 px-5 py-2" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      {clients.length === 0 ? (
        <p className="rounded-lg bg-white p-6 text-slate-600">No clients yet. Add your first client.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {clients.map((c) => (
            <div key={c.id} className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="font-semibold">{c.name}</div>
              <div className="mt-1 text-sm text-slate-600">{c.phone || 'No phone'} · {c.email || 'No email'}</div>
              <div className="mt-2 text-sm">{caseCount(c.id)} linked case(s)</div>
              <div className="mt-3">
                <button className="mr-3 text-sm font-semibold text-teal-800" onClick={() => { setForm(c); setError('') }}>Edit</button>
                <button className="text-sm font-semibold text-red-700" onClick={() => remove(c)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}