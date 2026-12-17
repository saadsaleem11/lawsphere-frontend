import { useState } from 'react'
import { ArrowLeftRight, ArrowRight, Search } from 'lucide-react'
import { useForensicData, ANALYSTS } from '../../context/ForensicDataContext'

const PLACES = ['Lab evidence room', 'Cold room A, shelf 1', 'Cold room A, shelf 2', 'Secure locker 3', ...ANALYSTS.map((a) => `Bench of ${a}`)]

const input = 'h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-sm'
const label = 'flex flex-col gap-1.5 text-sm font-semibold'

export default function ChainOfCustody() {
  const { cases, evOf, moveItem } = useForensicData()
  const [q, setQ] = useState('')
  const [openKey, setOpenKey] = useState(null)
  const [moveKey, setMoveKey] = useState(null)
  const [move, setMove] = useState({ to: PLACES[0], why: '' })
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const rows = cases
    .filter((c) => c.lab?.received)
    .flatMap((c) => Object.entries(c.lab.items || {}).map(([evId, li]) => ({ key: `${c.id}-${evId}`, c, evId: Number(evId), ev: evOf(Number(evId)), li })))
    .sort((a, b) => b.li.labNo.localeCompare(a.li.labNo))

  const text = q.trim().toLowerCase()
  const shown = rows.filter((r) => !text || `${r.li.labNo} ${r.ev?.code} ${r.ev?.item} ${r.c.code}`.toLowerCase().includes(text))

  function startMove(r) {
    setMsg('')
    setErr('')
    setMoveKey(r.key)
    setOpenKey(r.key)
    setMove({ to: PLACES.find((p) => p !== r.li.storage) || PLACES[0], why: '' })
  }

  function saveMove(r) {
    if (move.to === r.li.storage) return setErr('The item is already there. Choose a different place.')
    if (move.why.trim().length < 3) return setErr('Give the reason for the transfer.')
    setErr('')
    moveItem(r.c, r.evId, move.to, move.why.trim())
    setMoveKey(null)
    setMsg(`${r.li.labNo} moved to ${move.to}.`)
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Chain of Custody</h1>
      <p className="mb-4 text-sm text-slate-600">
        Every hand-over of every item, from the crime scene to the lab and back. Transfers recorded here also appear on the police side.
      </p>

      <div className="relative mb-4">
        <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          aria-label="Search items"
          className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
          placeholder="Search by lab number, police code, item or request"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <ArrowLeftRight size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">{rows.length === 0 ? 'No items in the lab yet' : 'No items match'}</p>
          <p className="text-sm text-slate-600">Items appear here once a request is received.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((r) => {
            const open = openKey === r.key
            const returned = r.li.storage === 'Returned'
            const custody = r.ev?.custody || []
            return (
              <li key={r.key} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold"><span dir="ltr">{r.li.labNo}</span> · {r.ev?.item}</div>
                    <div className="text-sm text-slate-600">{r.ev?.code} · {r.c.code}</div>
                    <div className="text-sm text-slate-700"><span className="font-semibold">Now at:</span> {returned ? 'Returned to the police' : r.li.storage}</div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${returned ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
                    {custody.length} hand-over{custody.length === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={() => setOpenKey(open ? null : r.key)} aria-expanded={open} className="min-h-[40px] rounded-lg px-3 text-sm font-semibold text-teal-700 hover:bg-slate-50">
                    {open ? 'Hide' : 'Show'} full chain
                  </button>
                  {!returned && (
                    <button onClick={() => startMove(r)} className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                      Record transfer
                    </button>
                  )}
                </div>

                {open && (
                  <ol className="mt-3 space-y-2 border-s-2 border-slate-200 ps-4">
                    {custody.map((h, i) => (
                      <li key={h.id || i} className="text-sm">
                        <div className="flex flex-wrap items-center gap-1.5 font-semibold">
                          <span className="text-xs font-normal text-slate-500">{i + 1}.</span>
                          {h.from} <ArrowRight size={14} className="text-slate-500 rtl:rotate-180" /> {h.to}
                        </div>
                        <div className="text-slate-600">{h.date}{h.note ? ` · ${h.note}` : ''}</div>
                      </li>
                    ))}
                  </ol>
                )}

                {moveKey === r.key && (
                  <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
                    <label className={label}>Move to
                      <select className={input} value={move.to} onChange={(e) => setMove({ ...move, to: e.target.value })}>
                        {PLACES.map((p) => <option key={p}>{p}</option>)}
                      </select>
                    </label>
                    <label className={label}>Reason
                      <input className={input} value={move.why} onChange={(e) => setMove({ ...move, why: e.target.value })} placeholder="e.g. Taken for DNA extraction" />
                    </label>
                    {err && <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">{err}</div>}
                    <div className="flex gap-2 sm:col-span-2">
                      <button onClick={() => saveMove(r)} className="min-h-[44px] rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white">Save transfer</button>
                      <button onClick={() => { setMoveKey(null); setErr('') }} className="min-h-[44px] rounded-lg px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100">Cancel</button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-4 text-xs text-slate-600">Every transfer is recorded with its date and reason. Entries cannot be edited or deleted.</p>
    </div>
  )
}