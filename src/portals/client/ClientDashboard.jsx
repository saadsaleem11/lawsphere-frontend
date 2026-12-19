import { CalendarDays, Gavel, Hourglass, Briefcase } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCaseFile, STAGE_HINT } from '../../context/CaseFileContext'
import { useHire } from '../../context/HireContext'
import CaseTracker, { StageBadge } from '../../components/CaseTracker'
import { daysUntil, niceDate } from '../../utils/dates'

// The client's start page: each case's progress at a glance and the next hearing.
export default function ClientDashboard() {
  const { user } = useAuth()
  const cf = useCaseFile()
  const { requests } = useHire()
  const cases = cf.clientCases()
  const mine = requests.filter((r) => r.client.email.toLowerCase() === user.email.toLowerCase())
  const waiting = mine.filter((r) => r.status === 'Pending')
  const next = cases.filter((c) => c.nextHearing && daysUntil(c.nextHearing) >= 0).sort((a, b) => a.nextHearing.localeCompare(b.nextHearing))[0]

  return (
    <div>
      <section className="mb-5 rounded-2xl bg-[#13203A] p-5 text-[#F5EFE3] md:p-6">
        <h1 className="font-serif text-2xl text-[#F5EFE3]">Welcome, {user.name.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-[#B8C2D3]">
          {next ? <>Your next hearing is on <span className="font-semibold text-[#E3C98F]">{niceDate(next.nextHearing)}</span>.</> : cases.length ? 'No hearing is fixed at the moment.' : 'Find a lawyer to get started.'}
        </p>
      </section>

      {waiting.length > 0 && (
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <Hourglass size={18} className="mt-0.5 shrink-0" />
          <span>{waiting.length} request{waiting.length > 1 ? 's are' : ' is'} waiting for a lawyer to accept.</span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section>
          <h2 className="mb-2 font-semibold">Your cases</h2>
          {cases.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              <Briefcase size={28} className="mx-auto mb-2 text-slate-400" />You don’t have a case yet.
            </div>
          ) : (
            <ul className="space-y-3">
              {cases.map((c) => (
                <li key={c.id}>
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0"><div className="font-semibold">{c.title}</div><div className="text-xs text-slate-600">{STAGE_HINT[c.stage]}</div></div>
                      <StageBadge stage={c.stage} />
                    </div>
                    <CaseTracker c={c} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <aside className="space-y-3">
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-1 flex items-center gap-2 font-semibold"><CalendarDays size={18} className="text-[#B8913F]" />Next hearing</h2>
            {next ? <><p className="text-sm font-medium">{niceDate(next.nextHearing)}</p><p className="text-xs text-slate-600">{next.title} · {next.court}</p></> : <p className="text-sm text-slate-600">Not fixed yet.</p>}
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-1 flex items-center gap-2 font-semibold"><Gavel size={18} className="text-[#B8913F]" />Latest court order</h2>
            {(() => {
              const o = cases.flatMap((c) => (c.orders || []).map((x) => ({ ...x, c }))).sort((a, b) => (b.at > a.at ? 1 : -1))[0]
              return o ? <><p className="text-sm font-medium">{o.title}</p><p className="text-xs text-slate-600">{o.c.title}</p></> : <p className="text-sm text-slate-600">No orders yet.</p>
            })()}
          </section>
        </aside>
      </div>
    </div>
  )
}
