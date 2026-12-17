import { useState } from 'react'
import { Save, HardDrive } from 'lucide-react'
import { useAdminData } from '../../context/AdminDataContext'

const TYPES = ['pdf', 'docx', 'jpg', 'png', 'txt', 'zip']

// Sample storage figures for the demo, in gigabytes.
const USAGE = [
  { portal: 'Lawyer', gb: 18.4 },
  { portal: 'Police', gb: 12.1 },
  { portal: 'Forensic', gb: 9.7 },
  { portal: 'Judge', gb: 6.2 },
  { portal: 'Client', gb: 2.3 },
  { portal: 'Case-law dataset', gb: 31.5 },
]
const QUOTA = 100

// Who may open each kind of document. Shown for reference; enforced by the backend.
const ACCESS = [
  { kind: 'Case-law judgments', who: 'Lawyers, judges, admins' },
  { kind: 'Client case documents', who: 'The client and their lawyer' },
  { kind: 'FIRs and investigation files', who: 'Assigned police officers, shared departments' },
  { kind: 'Evidence and forensic reports', who: 'Lab staff, requesting police, court after release' },
  { kind: 'Court orders and judgments', who: 'The judge, the parties and their lawyers' },
]

const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

export default function DocumentManagement() {
  const { policy, setObject } = useAdminData()
  const [form, setForm] = useState({ ...policy, maxMb: String(policy.maxMb), retentionYears: String(policy.retentionYears) })
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const used = USAGE.reduce((n, u) => n + u.gb, 0)
  const toggleType = (t) => setForm((f) => ({ ...f, types: f.types.includes(t) ? f.types.filter((x) => x !== t) : [...f.types, t] }))

  function save(e) {
    e.preventDefault()
    setMsg('')
    const maxMb = Number(form.maxMb)
    const years = Number(form.retentionYears)
    if (!maxMb || maxMb < 1 || maxMb > 500) return setErr('The upload limit must be between 1 and 500 MB.')
    if (form.types.length === 0) return setErr('Allow at least one file type.')
    if (!years || years < 1 || years > 50) return setErr('Keep documents for between 1 and 50 years.')
    if (!form.encrypt && !window.confirm('Turning off encryption leaves stored documents readable to anyone with server access. Continue?')) return
    setErr('')
    setObject('policy', { maxMb, types: form.types, retentionYears: years, encrypt: form.encrypt, virusScan: form.virusScan }, 'Changed document policy')
    setMsg('Document policy saved. Recorded in the audit log.')
  }

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Document Management</h1>
        <p className="text-sm text-slate-600">Storage policies, usage and access rules for every uploaded document.</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <h2 className="flex items-center gap-2 font-semibold"><HardDrive size={18} /> Storage used</h2>
          <span className="text-slate-600">{used.toFixed(1)} of {QUOTA} GB</span>
        </div>
        <div className="mb-4 h-3 rounded-full bg-slate-100">
          <div className="h-3 rounded-full bg-teal-600" style={{ width: `${Math.min(100, (used / QUOTA) * 100)}%` }} />
        </div>
        <ul className="space-y-2">
          {USAGE.map((u) => (
            <li key={u.portal} className="text-sm">
              <div className="mb-1 flex justify-between"><span>{u.portal}</span><span className="font-semibold">{u.gb} GB</span></div>
              <div className="h-1.5 rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-slate-400" style={{ width: `${(u.gb / used) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-600">Sample figures for the demo.</p>
      </section>

      <form onSubmit={save} noValidate className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Storage policy</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Largest upload (MB)
            <input className={input} value={form.maxMb} onChange={(e) => setForm({ ...form, maxMb: e.target.value })} inputMode="numeric" dir="ltr" />
          </label>
          <label className={label}>Keep documents for (years)
            <input className={input} value={form.retentionYears} onChange={(e) => setForm({ ...form, retentionYears: e.target.value })} inputMode="numeric" dir="ltr" />
          </label>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Allowed file types</legend>
          <div className="flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <label key={t} className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm uppercase">
                <input type="checkbox" className="h-4 w-4" checked={form.types.includes(t)} onChange={() => toggleType(t)} />
                {t}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          {[
            ['encrypt', 'Encrypt stored documents'],
            ['virusScan', 'Scan every upload for viruses'],
          ].map(([k, text]) => (
            <label key={k} className="flex min-h-[40px] cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" className="h-4 w-4" checked={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.checked })} />
              {text}
            </label>
          ))}
        </div>

        {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{err}</div>}
        {msg && <div role="status" className="rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}
        <button className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white">
          <Save size={16} /> Save policy
        </button>
      </form>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 font-semibold">Access controls</h2>
        <ul className="divide-y divide-slate-100">
          {ACCESS.map((a) => (
            <li key={a.kind} className="flex flex-col gap-0.5 py-2.5 text-sm sm:flex-row sm:justify-between sm:gap-4">
              <span className="font-semibold">{a.kind}</span>
              <span className="text-slate-600">{a.who}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-600">Administrators manage storage but cannot open confidential case documents without a logged reason.</p>
      </section>
    </div>
  )
}