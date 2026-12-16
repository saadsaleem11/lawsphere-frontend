import { useState } from 'react'
import { Inbox } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useHire } from '../../context/HireContext'
import { useLawyerData } from '../../context/LawyerDataContext'

const chip = {
  Pending: 'bg-amber-50 text-amber-800',
  Accepted: 'bg-teal-50 text-teal-800',
  Declined: 'bg-slate-100 text-slate-700',
}

export default function Requests() {
  const { user } = useAuth()
  const { requests, setStatus } = useHire()
  const { clients, addClient, addCase } = useLawyerData()
  const [filter, setFilter] = useState('Pending')

  const mine = requests.filter((r) => r.lawyer.email.toLowerCase() === user.email.toLowerCase())
  const shown = filter === 'All' ? mine : mine.filter((r) => r.status === filter)
  const pending = mine.filter((r) => r.status === 'Pending').length

  function accept(r) {
    const existing = clients.find((c) => (c.email || '').toLowerCase() === r.client.email.toLowerCase())
    const clientId = existing ? existing.id : addClient({ name: r.client.name, phone: '', email: r.client.email })
    addCase({
      title: r.title,
      type: r.type,
      court: '',
      status: 'In progress',
      clientId,
      nextHearing: '',
      stage: 'Filed',
      update: 'Your lawyer accepted your request and will contact you soon.',
    })
    setStatus(r.id, 'Accepted')
  }

  const tab = (key) => (
    <button
      type="button"
      aria-pressed={filter === key}
      onClick={() => setFilter(key)}
      className={`min-h-[40px] rounded-lg border px-4 text-sm ${
        filter === key ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700'
      }`}
    >
      {key === 'Pending' ? `Pending (${pending})` : key}
    </button>
  )

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold">Client Requests</h1>
      <p className="mb-4 text-sm text-slate-600">People asking you to represent them. Accepting adds them as a client and opens a case.</p>

      <div className="mb-4 flex gap-2">{tab('Pending')}{tab('Accepted')}{tab('Declined')}{tab('All')}</div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Inbox size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No {filter === 'All' ? '' : filter.toLowerCase() + ' '}requests</p>
          <p className="text-sm text-slate-600">New requests from clients will appear here.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((r) => (
            <li key={r.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-semibold">{r.title}</div>
                  <div className="text-sm text-slate-600">{r.type} · from {r.client.name} · {r.createdAt.slice(0, 10)}</div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs ${chip[r.status]}`}>{r.status}</span>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm text-slate-800">{r.description}</p>
              <div className="mt-1 text-xs text-slate-600" dir="ltr">{r.client.email}</div>
              {r.status === 'Pending' && (
                <div className="mt-4 flex gap-3">
                  <button onClick={() => accept(r)} className="min-h-[44px] rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white">Accept</button>
                  <button onClick={() => setStatus(r.id, 'Declined')} className="min-h-[44px] rounded-lg border border-slate-300 px-5 text-sm font-semibold text-slate-800">Decline</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}