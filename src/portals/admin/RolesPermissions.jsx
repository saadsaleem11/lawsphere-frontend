import { useState } from 'react'
import { Check, Minus, RotateCcw, Lock } from 'lucide-react'
import { useAdminData, ROLES, PERMISSIONS } from '../../context/AdminDataContext'

// Removing these would lock the administrator out, so they stay on.
const LOCKED = { admin: ['Manage users', 'View audit logs'] }

export default function RolesPermissions() {
  const { perms, setPerm, resetPerms } = useAdminData()
  const [role, setRole] = useState('lawyer')
  const [msg, setMsg] = useState('')

  const has = (r, p) => (perms[r] || []).includes(p)
  const locked = (r, p) => (LOCKED[r] || []).includes(p)

  function toggle(p) {
    if (locked(role, p)) return
    const on = !has(role, p)
    setPerm(role, p, on)
    setMsg(`${on ? 'Granted' : 'Removed'} “${p}” ${on ? 'to' : 'from'} ${role}. Recorded in the audit log.`)
  }

  function reset() {
    if (!window.confirm('Reset every role to its default permissions?')) return
    resetPerms()
    setMsg('All roles were reset to their default permissions.')
  }

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Roles &amp; Permissions</h1>
          <p className="text-sm text-slate-600">Control what each role can do. Changes apply to every account with that role.</p>
        </div>
        <button onClick={reset} className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800">
          <RotateCcw size={16} /> Reset to defaults
        </button>
      </div>

      {msg && <div role="status" className="rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div role="group" aria-label="Role" className="mb-4 flex flex-wrap gap-2">
          {ROLES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={role === r}
              onClick={() => { setRole(r); setMsg('') }}
              className={`min-h-[40px] rounded-lg border px-4 text-sm capitalize ${role === r ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700'}`}
            >
              {r} ({(perms[r] || []).length})
            </button>
          ))}
        </div>

        <ul className="divide-y divide-slate-100">
          {PERMISSIONS.map((p) => {
            const on = has(role, p)
            const lock = locked(role, p)
            return (
              <li key={p} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className={on ? 'text-slate-900' : 'text-slate-500'}>
                  {p}
                  {lock && <span className="ms-2 inline-flex items-center gap-1 text-xs text-slate-500"><Lock size={12} /> Required</span>}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={`${p} for ${role}`}
                  disabled={lock}
                  onClick={() => toggle(p)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-60 ${on ? 'bg-teal-600' : 'bg-slate-300'}`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'start-6' : 'start-1'}`} />
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="hidden rounded-xl border border-slate-200 bg-white p-5 md:block">
        <h2 className="mb-3 font-semibold">Overview of all roles</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-600">
                <th className="py-2 pe-3 text-start font-semibold">Permission</th>
                {ROLES.map((r) => <th key={r} className="px-2 py-2 text-center font-semibold capitalize">{r}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PERMISSIONS.map((p) => (
                <tr key={p}>
                  <td className="py-2 pe-3">{p}</td>
                  {ROLES.map((r) => (
                    <td key={r} className="px-2 py-2 text-center">
                      {has(r, p)
                        ? <Check size={16} className="mx-auto text-teal-700" aria-label="Allowed" />
                        : <Minus size={16} className="mx-auto text-slate-300" aria-label="Not allowed" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="text-xs text-slate-600">Demo: the portals show these permissions but do not enforce them yet. The backend will check them on every request.</p>
    </div>
  )
}