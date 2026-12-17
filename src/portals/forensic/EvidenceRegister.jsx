import { useState } from 'react'
import { ClipboardList, Search, Download } from 'lucide-react'
import { useForensicData } from '../../context/ForensicDataContext'

const field = 'h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm'

export default function EvidenceRegister() {
  const { cases, evOf, firOf } = useForensicData()
  const [q, setQ] = useState('')
  const [cond, setCond] = useState('')
  const [where, setWhere] = useState('')

  // One row per item the lab has received, across all requests.
  const rows = cases
    .filter((c) => c.lab?.received)
    .flatMap((c) =>
      Object.entries(c.lab.items || {}).map(([evId, li]) => {
        const ev = evOf(Number(evId))
        return { key: `${c.id}-${evId}`, c, ev, li, fir: firOf(c.firId) }
      }),
    )
    .sort((a, b) => b.li.labNo.localeCompare(a.li.labNo))

  const conditions = [...new Set(rows.map((r) => r.li.condition))]
  const text = q.trim().toLowerCase()
  const shown = rows
    .filter((r) => !cond || r.li.condition === cond)
    .filter((r) => !where || (where === 'returned' ? r.li.storage === 'Returned' : r.li.storage !== 'Returned'))
    .filter((r) => !text || `${r.li.labNo} ${r.ev?.code} ${r.ev?.item} ${r.c.code} ${r.fir?.number}`.toLowerCase().includes(text))

  function downloadCsv() {
    const head = ['Lab number', 'Police code', 'Item', 'Type', 'Condition', 'Received', 'Request', 'FIR', 'Storage']
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const lines = [head, ...shown.map((r) => [r.li.labNo, r.ev?.code, r.ev?.item, r.ev?.type, r.li.condition, r.c.lab.received, r.c.code, r.fir?.number, r.li.storage])]
    const url = URL.createObjectURL(new Blob([lines.map((l) => l.map(esc).join(',')).join('\n')], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'Evidence-register.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-5xl">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Evidence Register</h1>
          <p className="text-sm text-slate-600">Every item received by the lab, with its lab number and condition on arrival.</p>
        </div>
        <button onClick={downloadCsv} disabled={shown.length === 0} className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 disabled:opacity-50">
          <Download size={16} /> Download CSV
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            aria-label="Search the register"
            className="h-11 w-full rounded-lg border border-slate-300 bg-white ps-10 pe-3 text-sm"
            placeholder="Search by lab number, police code, item, request or FIR"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select aria-label="Condition" className={field} value={cond} onChange={(e) => setCond(e.target.value)}>
          <option value="">Any condition</option>
          {conditions.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Location" className={field} value={where} onChange={(e) => setWhere(e.target.value)}>
          <option value="">In lab and returned</option>
          <option value="lab">In the lab</option>
          <option value="returned">Returned</option>
        </select>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <ClipboardList size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">{rows.length === 0 ? 'No evidence received yet' : 'No items match'}</p>
          <p className="text-sm text-slate-600">{rows.length === 0 ? 'Receive a request in Examination Requests to register its items.' : 'Try different filters.'}</p>
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-600">{shown.length} of {rows.length} items</p>

          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-start text-slate-600">
                <tr>
                  {['Lab number', 'Item', 'Condition', 'Received', 'Request', 'Storage'].map((h) => (
                    <th key={h} className="px-4 py-3 text-start font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((r) => (
                  <tr key={r.key}>
                    <td className="px-4 py-3 font-semibold" dir="ltr">{r.li.labNo}</td>
                    <td className="px-4 py-3">
                      <div>{r.ev?.item}</div>
                      <div className="text-xs text-slate-600">{r.ev?.code} · {r.ev?.type}</div>
                    </td>
                    <td className={`px-4 py-3 ${r.li.condition === 'Sealed, intact' ? 'text-slate-800' : 'font-semibold text-red-700'}`}>{r.li.condition}</td>
                    <td className="px-4 py-3">{r.c.lab.received}</td>
                    <td className="px-4 py-3">
                      <div>{r.c.code}</div>
                      <div className="text-xs text-slate-600">{r.fir?.number}</div>
                    </td>
                    <td className="px-4 py-3">{r.li.storage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {shown.map((r) => (
              <li key={r.key} className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                <div className="font-semibold" dir="ltr">{r.li.labNo}</div>
                <div>{r.ev?.item} · {r.ev?.type}</div>
                <div className="text-slate-600">{r.ev?.code} · {r.c.code} · received {r.c.lab.received}</div>
                <div className={r.li.condition === 'Sealed, intact' ? 'text-slate-800' : 'font-semibold text-red-700'}>{r.li.condition}</div>
                <div className="text-slate-600">Storage: {r.li.storage}</div>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-4 text-xs text-slate-600">Items whose seal or packaging was not intact on arrival are shown in red.</p>
    </div>
  )
}