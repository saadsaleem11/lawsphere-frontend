import { useState } from 'react'
import { CheckCircle2, XCircle, FileText, Clock } from 'lucide-react'
import { registeredLawyers, approveLawyer, rejectLawyer, accountStatus } from '../../data/accounts'

const maskCnic = (c = '') => (c.length === 15 ? `${c.slice(0, 6)}•••••••${c.slice(13)}` : c)
const fmt = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')

const badge = {
  pending: 'bg-amber-50 text-amber-800',
  active: 'bg-green-50 text-green-800',
  rejected: 'bg-red-50 text-red-800',
  expired: 'bg-slate-100 text-slate-700',
}

// Lawyer accounts created through the sign-up page, with their photo, CNIC and licence.
export default function LawyerApprovals() {
  const [, setTick] = useState(0)
  const [rejecting, setRejecting] = useState(null)
  const [reason, setReason] = useState('')
  const refresh = () => setTick((n) => n + 1)

  const lawyers = registeredLawyers()
    .map((u) => ({ ...u, state: accountStatus(u) }))
    .sort((a, b) => (a.state === 'pending' ? -1 : 0) - (b.state === 'pending' ? -1 : 0))
  const pending = lawyers.filter((u) => u.state === 'pending').length

  return (
    <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">New lawyer sign-ups</h2>
          <p className="text-sm text-slate-600">Compare the live photo with the licence card, then approve or reject.</p>
        </div>
        {pending > 0 && <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm text-amber-800"><Clock size={14} />{pending} waiting</span>}
      </div>

      {lawyers.length === 0 && <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">No lawyers have signed up yet.</p>}

      <div className="flex flex-col gap-3">
        {lawyers.map((u) => (
          <div key={u.email} className="flex flex-col gap-4 rounded-lg border border-slate-200 p-4 md:flex-row">
            <div className="flex shrink-0 gap-3">
              {u.selfie ? (
                <img src={u.selfie} alt={`Live photo of ${u.name}`} className="h-24 w-20 -scale-x-100 rounded-md object-cover" />
              ) : (
                <div className="flex h-24 w-20 items-center justify-center rounded-md bg-slate-100 text-xs text-slate-500">No photo</div>
              )}
              {u.licence?.fileType === 'image' && u.licence.file ? (
                <a href={u.licence.file} download={u.licence.fileName} title="Download licence card">
                  <img src={u.licence.file} alt={`Licence card of ${u.name}`} className="h-24 w-36 rounded-md border object-cover" />
                </a>
              ) : (
                <a
                  href={u.licence?.file || undefined}
                  download={u.licence?.fileName}
                  className="flex h-24 w-36 flex-col items-center justify-center gap-1 rounded-md border bg-slate-50 px-2 text-center text-xs text-slate-600"
                >
                  <FileText size={20} />
                  {u.licence?.fileName || 'No file'}
                </a>
              )}
              {u.cnicCard?.photo && <img src={u.cnicCard.photo} alt={`CNIC of ${u.name}`} className="h-24 w-36 rounded-md border object-cover" />}
            </div>

            <div className="min-w-0 flex-1 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{u.name}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs ${badge[u.state]}`}>
                  {u.state === 'pending' && u.licence?.renewal ? 'renewal' : u.state}
                </span>
              </div>
              <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-slate-600">
                <dt>Email</dt><dd dir="ltr" className="truncate">{u.email}</dd>
                <dt>Mobile</dt><dd dir="ltr">{u.phone}</dd>
                <dt>CNIC</dt><dd dir="ltr">{maskCnic(u.cnic)}</dd>
                <dt>Licence</dt><dd>{u.licence?.council} · <span dir="ltr">{u.licence?.enrolment}</span></dd>
                <dt>Valid until</dt><dd>{fmt(u.licence?.expiry)}</dd>
                {u.licence?.level && <><dt>Advocate of</dt><dd>{u.licence.level}</dd></>}
                {u.licence?.enrolledOn && <><dt>Enrolled on</dt><dd>{fmt(u.licence.enrolledOn)}</dd></>}
                {u.licence?.hcDate && <><dt>High Court enrolment</dt><dd>{fmt(u.licence.hcDate)}</dd></>}
                {u.licence?.barAssociation && <><dt>Bar Association</dt><dd>{u.licence.barAssociation}</dd></>}
                {u.cnicCard?.father && <><dt>Father’s name</dt><dd>{u.cnicCard.father}</dd></>}
                {u.cnicCard?.expiry && <><dt>CNIC valid until</dt><dd>{fmt(u.cnicCard.expiry)}</dd></>}
              </dl>
              {(u.cnicCard || u.licence?.nameOnCard) && <p className="mt-1.5 text-xs text-slate-500">Some details were read from card photos. Compare them with the pictures.</p>}
              {u.licence?.nameOnCard && u.licence.nameOnCard.toLowerCase() !== u.name.toLowerCase() && (
                <p className="mt-1.5 rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-900">{`Name on the licence card reads “${u.licence.nameOnCard}”. Check it matches.`}</p>
              )}
              {u.licence?.cnicOnCard && u.licence.cnicOnCard !== u.cnic && (
                <p className="mt-1.5 rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-900">{`CNIC on the licence card reads ${u.licence.cnicOnCard}, not ${u.cnic}. Check it matches.`}</p>
              )}
              {u.state === 'rejected' && u.rejectReason && <p className="mt-2 text-xs text-red-700">Rejected: {u.rejectReason}</p>}
            </div>

            {u.state === 'pending' && (
              <div className="flex shrink-0 flex-col gap-2 md:w-48">
                {rejecting === u.email ? (
                  <>
                    <label className="text-xs text-slate-700">
                      Reason (the lawyer will see this)
                      <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} className="mt-1 w-full rounded-md border border-slate-300 p-2 text-sm" />
                    </label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          if (!reason.trim()) return
                          rejectLawyer(u.email, reason.trim())
                          setRejecting(null)
                          setReason('')
                          refresh()
                        }}
                        className="flex-1 rounded-md bg-red-700 py-2 text-sm text-white"
                      >
                        Reject
                      </button>
                      <button onClick={() => setRejecting(null)} className="flex-1 rounded-md border py-2 text-sm">Cancel</button>
                    </div>
                  </>
                ) : (
                  <>
                    <button onClick={() => { approveLawyer(u.email); refresh() }} className="flex items-center justify-center gap-1.5 rounded-md bg-green-700 py-2 text-sm text-white hover:bg-green-800">
                      <CheckCircle2 size={16} />Approve
                    </button>
                    <button onClick={() => { setRejecting(u.email); setReason('') }} className="flex items-center justify-center gap-1.5 rounded-md border border-red-300 py-2 text-sm text-red-700 hover:bg-red-50">
                      <XCircle size={16} />Reject
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
