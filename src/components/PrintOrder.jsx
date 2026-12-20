import { useEffect, useState } from 'react'
import { Printer } from 'lucide-react'

const day = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

// A Print button for one recorded order or judgment. It lays the order out as a court order sheet
// (court, case number, parties, text, date, judge) and opens the browser's print dialog.
export default function PrintOrder({ order, c }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!on) return
    const t = setTimeout(() => { window.print(); setOn(false) }, 50)
    return () => clearTimeout(t)
  }, [on])
  const courtNo = c.links?.find((l) => l.kind === 'Court')?.number

  return (
    <>
      <button onClick={() => setOn(true)} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 print:hidden"><Printer size={14} />Print</button>
      {on && (
        <div className="print-area fixed -left-[9999px] top-0 w-[680px] bg-white p-10 text-black print:static">
          <div className="text-center">
            <div className="text-lg font-bold uppercase">{`In the ${c.court}`}</div>
            {courtNo && <div className="mt-1 text-sm">{courtNo}</div>}
            <div className="mt-4 text-base font-semibold">{c.title}</div>
            <div className="mt-6 text-lg font-bold uppercase tracking-wide">{order.kind === 'Judgment' ? 'Judgment' : 'Order'}</div>
            <div className="text-sm">{order.title}</div>
          </div>
          <p className="mt-6 whitespace-pre-line text-justify text-sm leading-7">{order.text}</p>
          <div className="mt-12 flex justify-between text-sm">
            <span>{`Dated: ${day(order.at)}`}</span>
            <span className="text-end">{order.by}<br />{c.court}</span>
          </div>
          <p className="mt-10 text-center text-xs">{`Printed from LawSphere · ${c.id}`}</p>
        </div>
      )}
    </>
  )
}
