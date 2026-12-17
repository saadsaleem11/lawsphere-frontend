import { useState } from 'react'
import { Archive, Undo2 } from 'lucide-react'
import { useForensicData } from '../../context/ForensicDataContext'

const LOCATIONS = ['Lab evidence room', 'Cold room A, shelf 1', 'Cold room A, shelf 2', 'Secure locker 3']

const field = 'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm'

export default function EvidenceStorage() {
  const { cases, evOf, moveItem, returnItem } = useForensicData()
  const [tab, setTab] = useState('stored')
  const [msg, setMsg] = useState('')

  const rows = cases
    .filter((c) => c.lab?.received)
    .flatMap((c) => Object.entries(c.lab.items || {}).map(([evId, li]) => ({ key: `${c.id}-${evId}`, c, evId: Number(evId), ev: evOf(Number(evId)), li })))

  const stored = rows.filter((r) => r.li.storage !== 'Returned')
  const returned = rows.filter((r) => r.li.storage === 'Returned').sort((a, b) => (b.li.returned || '').localeCompare(a.li.returned || ''))

  // Group stored items by where they are, keeping known rooms first.
  const places = [...new Set([...LOCATIONS, ...stored.map((r) => r.li.storage)])].filter((p) => stored.some((r) => r.li.storage === p))
  const finished = (c) => c.stage === 'Approved' || c.stage === 'Released'

  function move(r, to) {
    if (to === r.li.storage) return
    moveItem(r.c, r.evId, to, 'Storage location changed.')
    setMsg(`${r.li.labNo} moved to ${to}.`)
  }

  function giveBack(r) {
    const warn = finished(r.c) ? '' : ' The examination is not finished yet.'
    if (!window.confirm(`Return ${r.li.labNo} (${r.ev?.item}) to the police?${warn}`)) return
    returnItem(r.c, r.evId)
    setMsg(`${r.li.labNo} returned to the police. The transfer is in its chain of custody.`)
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">Evidence Storage</h1>
      <p className="mb-4 text-sm text-slate-600">Where every item is kept in the lab, and which items have gone back to the police.</p>

      <div className="mb-4 flex gap-2">
        {[['stored', `In storage (${stored.length})`], ['returned', `Returned (${returned.length})`]].map(([k, label]) => (
          <button
            key={k}
            type="button"
            aria-pressed={tab === k}
            onClick={() => setTab(k)}
            className={`min-h-[40px] rounded-lg border px-4 text-sm ${tab === k ? 'border-[#0B2239] bg-[#0B2239] font-semibold text-white' : 'border-slate-300 bg-white text-slate-700'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {msg && <div role="status" className="mb-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{msg}</div>}

      {tab === 'stored' && (stored.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Archive size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">Nothing in storage</p>
          <p className="text-sm text-slate-600">Received items appear here.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {places.map((p) => (
            <section key={p}>
              <h2 className="mb-2 text-sm font-semibold text-slate-700">{p} · {stored.filter((r) => r.li.storage === p).length}</h2>
              <ul className="space-y-2">
                {stored.filter((r) => r.li.storage === p).map((r) => (
                  <li key={r.key} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold"><span dir="ltr">{r.li.labNo}</span> · {r.ev?.item}</div>
                      <div className="text-slate-600">{r.c.code} · {finished(r.c) ? 'Examination finished' : 'Examination open'}</div>
                    </div>
                    <label className="flex items-center gap-2 font-semibold">Move to
                      <select className={field} value={LOCATIONS.includes(r.li.storage) ? r.li.storage : ''} onChange={(e) => move(r, e.target.value)}>
                        {!LOCATIONS.includes(r.li.storage) && <option value="">{r.li.storage}</option>}
                        {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
                      </select>
                    </label>
                    <button onClick={() => giveBack(r)} className="flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 px-3 font-semibold text-slate-800 hover:bg-slate-50">
                      <Undo2 size={16} /> Return to police
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ))}

      {tab === 'returned' && (returned.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Archive size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No items returned yet</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {returned.map((r) => (
            <li key={r.key} className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
              <div className="font-semibold"><span dir="ltr">{r.li.labNo}</span> · {r.ev?.item}</div>
              <div className="text-slate-600">{r.c.code} · returned {r.li.returned || ''} · now at {r.ev?.location}</div>
            </li>
          ))}
        </ul>
      ))}
      <p className="mt-4 text-xs text-slate-600">Every move and return is added to the item’s chain of custody.</p>
    </div>
  )
}