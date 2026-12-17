import { useState } from 'react'
import { Users, Search, UserX, UserCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useAdminData, ROLES } from '../../context/AdminDataContext'
import { allUsers, getRegistered } from '../../data/accounts'

const field = 'h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm'

export default function UserManagement() {
  const { user: me } = useAuth()
  const { suspended, setSuspended } = useAdminData()
  const [q, setQ] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [msg, setMsg] = useState('')

  const registered = getRegistered().map((u) => u.email.toLowerCase())
  const users = allUsers().map((u) => ({
    ...u,
    status: suspended.includes(u.email.toLowerCase()) ? 'Suspended' : 'Active',
    source: registered.includes(u.email.toLowerCase()) ? 'Signed up' : 'Demo account',
  }))

  const text = q.trim().toLowerCase()
  const shown = users
    .filter((u) => !role || u.role === role)
    .filter((u) => !status || u.status === status)
    .filter((u) => !text || `${u.name} ${u.email}`.toLowerCase().includes(text))

  function toggle(u) {
    const on = u.status === 'Active'
    const verb = on ? 'Suspend' : 'Reactivate'
    if (!window.confirm(`${verb} ${u.name} (${u.email})?${on ? ' They will not be able to sign in.' : ''}`)) return
    setSuspended(u.email, on)
    setMsg(`${u.name} ${on ? 'suspended' : 'reactivated'}. This was recorded in the audit log.`)
  }

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold">User Management</h1>
      <p className="mb-4 text-sm text-slate-600">All accounts across the six portals. Suspended users cannot sign in.</p>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search users"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by name or email"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select aria-label="Role" className={field} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          {ROLES.map((r) => <option key={r} value={r} className="capitalize">{r}</option>)}
        </select>
        <select aria-label="Status" className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Active and suspended</option>
          <option>Active</option>
          <option>Suspended</option>
        </select>
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Users size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No users match</p>
          <p className="text-sm text-slate-600">Try different filters.</p>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-600">{shown.length} of {users.length} accounts</p>
          <ul className="space-y-2">
            {shown.map((u) => {
              const self = u.email.toLowerCase() === me.email.toLowerCase()
              const initials = u.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
              return (
                <li key={u.email} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${u.status === 'Active' ? 'bg-[#0B2239] text-white' : 'bg-slate-200 text-slate-500'}`}>{initials}</span>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{u.name}{self && <span className="ms-2 text-xs font-normal text-slate-500">(you)</span>}</div>
                    <div className="truncate text-sm text-slate-600" dir="ltr">{u.email}</div>
                    <div className="text-xs capitalize text-slate-600">{u.role} · {u.source}</div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${u.status === 'Active' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>{u.status}</span>
                  {self ? (
                    <span className="text-xs text-slate-500">Cannot change own account</span>
                  ) : (
                    <button
                      onClick={() => toggle(u)}
                      className={`flex min-h-[40px] items-center gap-2 rounded-lg border px-3 text-sm font-semibold ${
                        u.status === 'Active' ? 'border-red-200 text-red-700 hover:bg-red-50' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      {u.status === 'Active' ? <><UserX size={16} /> Suspend</> : <><UserCheck size={16} /> Reactivate</>}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
      <p className="mt-4 text-xs text-slate-600">Demo: accounts are stored in this browser. Real account changes need the backend.</p>
    </div>
  )
}