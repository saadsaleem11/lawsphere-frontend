import { Link } from 'react-router-dom'

export const fmt = (iso) =>
  iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'
export const fmtDate = (iso) =>
  iso ? new Date(iso.length <= 10 ? `${iso}T00:00:00` : iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

const tone = {
  Draft: 'bg-slate-100 text-slate-700',
  Submitted: 'bg-teal-50 text-teal-800',
  'Under Review': 'bg-indigo-50 text-indigo-800',
  'Clarification Requested': 'bg-amber-50 text-amber-800',
  'Clarification requested': 'bg-amber-50 text-amber-800',
  Resubmitted: 'bg-teal-50 text-teal-800',
  Accepted: 'bg-emerald-50 text-emerald-800',
  Assigned: 'bg-slate-100 text-slate-700',
  'Evidence received': 'bg-teal-50 text-teal-800',
  'In examination': 'bg-indigo-50 text-indigo-800',
  'Report submitted': 'bg-teal-50 text-teal-800',
  Completed: 'bg-emerald-50 text-emerald-800',
  Open: 'bg-amber-50 text-amber-800',
  Answered: 'bg-emerald-50 text-emerald-800',
  'Awaiting police': 'bg-amber-50 text-amber-800',
  Ordered: 'bg-amber-50 text-amber-800',
  'More asked': 'bg-amber-50 text-amber-800',
  Pending: 'bg-amber-50 text-amber-800',
  Allowed: 'bg-emerald-50 text-emerald-800',
  Rejected: 'bg-red-50 text-red-700',
  Sent: 'bg-amber-50 text-amber-800',
  Confirmed: 'bg-emerald-50 text-emerald-800',
  Declined: 'bg-red-50 text-red-700',
}

export function Badge({ status }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${tone[status] || 'bg-slate-100 text-slate-700'}`}>{status}</span>
}

export function SourceTag({ source }) {
  const map = { police: 'Police', forensic: 'Forensic', lawyer: 'Lawyer', judge: 'Court', admin: 'Admin' }
  return <span className="rounded-md border border-slate-200 px-2 py-0.5 text-xs text-slate-600">{map[source] || source}</span>
}

export function PageHeader({ title, sub, children }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {sub && <p className="mt-1 text-sm text-slate-600">{sub}</p>}
      </div>
      {children}
    </div>
  )
}

export function Card({ title, action, to, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="font-semibold">{title}</h2>}
          {action && to && <Link to={to} className="text-sm font-semibold text-teal-700 hover:underline">{action}</Link>}
        </div>
      )}
      {children}
    </section>
  )
}

export function Empty({ children }) {
  return <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">{children}</p>
}

export const input = 'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm'
export const area = 'w-full rounded-lg border border-slate-300 bg-white p-3 text-sm'
export const primary = 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50'
export const secondary = 'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50'

// Example text for the findings box, matched to the kind of examination.
export const FINDING_HINT = {
  'DNA profiling': 'e.g. DNA profile obtained from the blade matches the reference sample.',
  Fingerprints: 'e.g. Two latent prints lifted from the door handle match the right thumb of the accused.',
  'Post-mortem': 'e.g. Cause of death is a single stab wound to the chest; time of death about 10 pm.',
  'Document examination': 'e.g. The signature on the agreement does not match the specimen signatures.',
  'Digital forensics': 'e.g. Call records and chat messages recovered from the phone, dated 3 to 5 March.',
  'Blood grouping': 'e.g. Blood on the shirt is group B+, the same as the victim.',
  Ballistics: 'e.g. The bullet recovered was fired from the seized pistol.',
}
export const findingHint = (exam) => FINDING_HINT[exam] || 'e.g. What the examination showed, item by item.'
