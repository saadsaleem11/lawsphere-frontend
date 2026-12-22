import { Link } from 'react-router-dom'
import { Download } from 'lucide-react'
import { useAdminData, ROLES } from '../../context/AdminDataContext'
import { useCaseFile } from '../../context/CaseFileContext'
import { allUsers } from '../../data/accounts'
import { todayStr } from '../../utils/dates'

// Sample usage for the last 7 days; the backend will supply real figures.
const WEEK = [
  { day: 'Mon', signIns: 42, searches: 160 },
  { day: 'Tue', signIns: 55, searches: 210 },
  { day: 'Wed', signIns: 61, searches: 236 },
  { day: 'Thu', signIns: 48, searches: 190 },
  { day: 'Fri', signIns: 66, searches: 255 },
  { day: 'Sat', signIns: 21, searches: 88 },
  { day: 'Sun', signIns: 14, searches: 45 },
]
const PERFORMANCE = [
  { label: 'Uptime (30 days)', value: '99.8%' },
  { label: 'Average page load', value: '1.2 s' },
  { label: 'API errors (7 days)', value: '0.4%' },
  { label: 'Peak users online', value: '38' },
]

function Bars({ data, field, color }) {
  const max = Math.max(...data.map((d) => d[field]))
  return (
    <div className="flex h-40 items-end gap-2">
      {data.map((d) => (
        <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
          <span className="text-xs font-semibold text-slate-700">{d[field]}</span>
          <div className={`w-full rounded-t ${color}`} style={{ height: `${(d[field] / max) * 75}%` }} />
          <span className="text-xs text-slate-600">{d.day}</span>
        </div>
      ))}
    </div>
  )
}

function Section({ title, hint, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold">{title}</h2>
      {hint && <p className="mb-3 text-xs text-slate-600">{hint}</p>}
      {!hint && <div className="mb-3" />}
      {children}
    </section>
  )
}

export default function ReportsAnalytics() {
  const { verifications, dataset, audit } = useAdminData()
  const cf = useCaseFile()
  const users = allUsers()

  // Live figures from the other portals' data in this browser.
  // Counted from the shared case file, so every action in any portal shows up here.
  const inCourt = cf.cases.filter((c) => ['Registered', 'Hearing'].includes(c.stage))
  const work = [
    { label: 'Cases waiting in the filing queue', value: cf.cases.filter((c) => c.stage === 'Submitted').length, to: '/admin/filing' },
    { label: 'Cases in court', value: inCourt.length, to: '/admin/case-linking' },
    { label: 'Cases decided', value: cf.cases.filter((c) => ['Judgment', 'Closed'].includes(c.stage)).length },
    { to: '/admin/case-linking', label: 'FIRs linked to cases', value: cf.cases.reduce((n, c) => n + c.links.filter((l) => l.kind === 'FIR').length, 0) },
    { label: 'Orders and judgments', value: cf.cases.reduce((n, c) => n + (c.orders || []).length, 0) },
    { label: 'Hearings recorded', value: cf.cases.reduce((n, c) => n + (c.hearingLog || []).length, 0) },
    { label: 'Applications waiting for a judge', value: (cf.applications || []).filter((a) => a.status === 'Pending').length },
    { label: 'Court-ordered police investigations open', value: (cf.investigations || []).filter((x) => x.status !== 'Completed').length },
    { label: 'Forensic examinations open', value: cf.requests.filter((r) => r.status !== 'Completed').length },
    { label: 'Forensic reports submitted', value: cf.submissions.filter((x) => x.source === 'forensic' && x.status !== 'Draft').length },
  ]

  const byRole = ROLES.map((r) => ({ role: r, n: users.filter((u) => u.role === r).length }))
  const decided = verifications.filter((v) => v.status !== 'Pending')
  const approvalRate = decided.length ? Math.round((decided.filter((v) => v.status === 'Approved').length / decided.length) * 100) : 0

  function download() {
    const lines = [
      'LAWSPHERE: PLATFORM REPORT',
      `Generated ${todayStr()}. Demo figures where marked.`,
      '',
      'USERS BY ROLE',
      ...byRole.map((b) => `- ${b.role}: ${b.n}`),
      `Total: ${users.length}`,
      '',
      'CASE WORK',
      ...work.map((w) => `- ${w.label}: ${w.value}`),
      '',
      'VERIFICATION',
      `- Pending: ${verifications.filter((v) => v.status === 'Pending').length}`,
      `- Approval rate: ${approvalRate}%`,
      '',
      'DATASET',
      `- Records added by admins: ${dataset.length}`,
      `- Audit log entries: ${audit.length}`,
      '',
      'USAGE, LAST 7 DAYS (sample)',
      ...WEEK.map((d) => `- ${d.day}: ${d.signIns} sign-ins, ${d.searches} searches`),
      '',
      'PERFORMANCE (sample)',
      ...PERFORMANCE.map((p) => `- ${p.label}: ${p.value}`),
    ]
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `LawSphere-report-${todayStr()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Reports &amp; Analytics</h1>
          <p className="text-sm text-slate-600">Usage and system performance across LawSphere.</p>
        </div>
        <button onClick={download} className="flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white">
          <Download size={16} /> Download report
        </button>
      </div>

      <Section title="Case work across the portals" hint="Live figures from the shared case file in this browser.">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {work.map((w) => {
            const inner = <><dd className="text-2xl font-bold text-teal-700">{w.value}</dd><dt className="text-sm text-slate-600">{w.label}</dt></>
            return w.to
              ? <Link key={w.label} to={w.to} className="block rounded-lg border border-transparent bg-slate-50 p-3 hover:border-[#C9A45C]">{inner}</Link>
              : <div key={w.label} className="rounded-lg bg-slate-50 p-3">{inner}</div>
          })}
        </dl>
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Sign-ins, last 7 days" hint="Sample figures.">
          <Bars data={WEEK} field="signIns" color="bg-teal-600" />
        </Section>
        <Section title="AI searches, last 7 days" hint="Sample figures.">
          <Bars data={WEEK} field="searches" color="bg-[#0B2239]" />
        </Section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Users by role">
          <ul className="space-y-2">
            {byRole.map((b) => (
              <li key={b.role} className="text-sm">
                <div className="mb-1 flex justify-between capitalize"><span>{b.role}</span><span className="font-semibold">{b.n}</span></div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-teal-600" style={{ width: `${users.length ? (b.n / users.length) * 100 : 0}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-slate-700">Verification approval rate: <span className="font-semibold">{approvalRate}%</span> of {decided.length} decided requests.</p>
        </Section>

        <Section title="System performance" hint="Sample figures.">
          <dl className="grid grid-cols-2 gap-3">
            {PERFORMANCE.map((p) => (
              <div key={p.label} className="rounded-lg bg-slate-50 p-3">
                <dd className="text-xl font-bold text-teal-700">{p.value}</dd>
                <dt className="text-sm text-slate-600">{p.label}</dt>
              </div>
            ))}
          </dl>
        </Section>
      </div>
    </div>
  )
}