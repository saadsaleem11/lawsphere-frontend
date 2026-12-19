import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Inbox, Check } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useHire } from '../../context/HireContext'
import { useCaseFile } from '../../context/CaseFileContext'
import Modal from '../../components/Modal'

const chip = {
  Pending: 'bg-amber-50 text-amber-800',
  Accepted: 'bg-emerald-50 text-emerald-800',
  Declined: 'bg-slate-100 text-slate-700',
}

// People asking the lawyer to take their case. Accepting opens the case file straight away.
export default function Requests() {
  const { user } = useAuth()
  const { requests, setStatus } = useHire()
  const cf = useCaseFile()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('Pending')
  const [declining, setDeclining] = useState(null)

  const mine = requests.filter((r) => r.lawyer.email.toLowerCase() === user.email.toLowerCase())
  const shown = filter === 'All' ? mine : mine.filter((r) => r.status === filter)
  const count = (s) => mine.filter((r) => r.status === s).length

  function accept(r) {
    const id = cf.openCase({ title: r.title, type: r.type, court: '', summary: r.description, client: r.client, from: 'Client request' })
    setStatus(r.id, 'Accepted')
    navigate(`/lawyer/cases/${id}?tab=documents`)
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold">Client Requests</h1>
      <p className="mb-4 mt-1 text-sm text-slate-600">People asking you to take their case. Accepting opens the case file, ready for its documents.</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {['Pending', 'Accepted', 'Declined', 'All'].map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={filter === k}
            onClick={() => setFilter(k)}
            className={`min-h-[40px] rounded-full border px-4 text-sm ${filter === k ? 'border-[#0E1A2B] bg-[#0E1A2B] font-semibold text-[#E3C98F]' : 'border-slate-300 bg-white text-slate-700'}`}
          >
            {k}{k !== 'All' ? ` (${count(k)})` : ''}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Inbox size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No {filter === 'All' ? '' : filter.toLowerCase() + ' '}requests</p>
          <p className="text-sm text-slate-600">New requests from clients appear here and on the bell.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((r) => (
            <li key={r.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4E9CF] text-sm font-semibold text-[#9C7A33]">
                  {r.client.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{r.title}</div>
                  <div className="text-sm text-slate-600">{r.type} · {r.client.name} · {new Date(r.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs ${chip[r.status]}`}>{r.status}</span>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm text-slate-800">“{r.description}”</p>
              {r.status === 'Pending' && (
                <div className="mt-4 flex flex-wrap gap-3">
                  <button onClick={() => accept(r)} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800"><Check size={16} />Accept and open case</button>
                  <button onClick={() => setDeclining(r)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800">Decline</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {declining && (
        <Modal title={`Decline ${declining.client.name}?`} onClose={() => setDeclining(null)}>
          <p className="text-sm text-slate-700">They will see that you can’t take this case, so they can ask another lawyer.</p>
          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => setDeclining(null)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Cancel</button>
            <button onClick={() => { setStatus(declining.id, 'Declined'); setDeclining(null) }} className="min-h-[44px] rounded-lg bg-red-700 px-4 text-sm font-semibold text-white">Decline</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
