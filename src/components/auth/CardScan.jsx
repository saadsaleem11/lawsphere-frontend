import { useEffect, useRef, useState } from 'react'
import { CreditCard, Camera, Upload, Check, X, AlertTriangle, RotateCcw } from 'lucide-react'
import { readCard } from '../../utils/cardScan'

const fmt = (iso) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

const FIELDS = {
  cnic: [['name', 'Name'], ['father', 'Father’s name'], ['cnic', 'CNIC number'], ['dob', 'Date of birth', fmt], ['expiry', 'CNIC valid until', fmt]],
  licence: [['name', 'Name'], ['father', 'Father’s name'], ['cnic', 'CNIC on the card'], ['council', 'Bar Council'], ['enrolment', 'Licence / enrolment number'],
    ['level', 'Advocate of'], ['enrolledOn', 'Date of enrolment', fmt], ['hcDate', 'High Court enrolment', fmt], ['barAssociation', 'Bar Association'], ['expiry', 'Licence valid until', fmt]],
}
// Details every card should show; the rest differ from one Bar Council's card to another.
const NEED = { cnic: ['name', 'father', 'cnic', 'dob', 'expiry'], licence: ['name', 'council', 'enrolment', 'expiry'] }

// "Scan your card": take or upload a photo of a CNIC or licence card. The text is read in the browser,
// the details found are shown for checking, and "Use these details" fills the form.
// Typing by hand always stays possible.
export default function CardScan({ kind, councils, onUse, done }) {
  const [open, setOpen] = useState(false)
  const [phase, setPhase] = useState('pick') // pick | reading | done | failed
  const [pct, setPct] = useState(0)
  const [photo, setPhoto] = useState(null)
  const [file, setFile] = useState(null)
  const [found, setFound] = useState({})
  const cam = useRef(null)
  const up = useRef(null)
  const title = kind === 'cnic' ? 'Scan your CNIC' : 'Scan your Bar Council licence card'

  useEffect(() => () => photo && URL.revokeObjectURL(photo), [photo])

  function reset() { setPhase('pick'); setPct(0); setFound({}); setFile(null); setPhoto(null) }

  async function read(f) {
    if (!f) return
    if (!f.type.startsWith('image/')) { setPhase('failed'); setFound({ error: 'Use a photo (JPG or PNG) of the card.' }); return }
    setFile(f); setPhoto(URL.createObjectURL(f)); setPhase('reading'); setPct(0)
    try {
      const res = await readCard(f, kind, councils, setPct)
      setFound(res)
      setPhase(Object.values(res).some(Boolean) ? 'done' : 'failed')
    } catch {
      setFound({ error: 'The card reader could not start. Check your internet connection, or type the details by hand.' })
      setPhase('failed')
    }
  }

  const got = FIELDS[kind].filter(([k]) => found[k])
  const missing = FIELDS[kind].filter(([k]) => NEED[kind].includes(k) && !found[k])

  return (
    <>
      <button type="button" onClick={() => { reset(); setOpen(true) }}
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg border-[1.5px] border-dashed border-[#C9A45C] bg-[#FBF6EA] px-3 text-sm font-medium text-[#7A5E22] transition hover:bg-[#F6EDD6]">
        {done ? <Check size={18} className="text-emerald-700" /> : <CreditCard size={18} />}{done ? (kind === 'cnic' ? 'CNIC read' : 'Licence card read') : title}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 text-slate-900 sm:rounded-2xl">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">{title}</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-slate-100"><X size={20} /></button>
            </div>

            {phase === 'pick' && (
              <>
                <p className="mb-4 text-sm text-slate-600">{kind === 'cnic' ? 'Use the front of your smart CNIC, the side with the English text.' : 'Use the front of your Bar Council card, the side with your name, licence number and “Valid upto” date.'} Lay it flat in good light, fill the frame, and avoid glare.</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button type="button" onClick={() => cam.current?.click()} className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold hover:border-[#C9A45C]"><Camera size={24} className="text-[#9C7A33]" />Take a photo</button>
                  <button type="button" onClick={() => up.current?.click()} className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold hover:border-[#C9A45C]"><Upload size={24} className="text-[#9C7A33]" />Upload a photo</button>
                </div>
                <input ref={cam} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => read(e.target.files?.[0])} />
                <input ref={up} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => read(e.target.files?.[0])} />
                <p className="mt-4 text-xs text-slate-500">The photo is read on your device. You check every detail before it is used.</p>
              </>
            )}

            {photo && phase !== 'pick' && <img src={photo} alt="Your card" className="mb-4 max-h-48 w-full rounded-lg border border-slate-200 object-contain" />}

            {phase === 'reading' && (
              <div role="status" aria-live="polite">
                <p className="mb-2 text-sm font-medium">{pct ? `Reading the card… ${pct}%` : 'Getting the card reader ready…'}</p>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#C9A45C] transition-all" style={{ width: `${Math.max(pct, 6)}%` }} /></div>
                <p className="mt-2 text-xs text-slate-500">The first scan takes a little longer while the reader downloads.</p>
              </div>
            )}

            {phase === 'done' && (
              <>
                <p className="mb-2 text-sm font-medium">Check these details:</p>
                <ul className="mb-3 divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {got.map(([k, label, show]) => (
                    <li key={k} className="flex items-start justify-between gap-3 px-3 py-2.5 text-sm">
                      <span className="text-slate-600">{label}</span>
                      <span className="flex items-center gap-1.5 text-end font-semibold" dir="ltr"><Check size={15} className="shrink-0 text-emerald-700" />{show ? show(found[k]) : found[k]}</span>
                    </li>
                  ))}
                </ul>
                {missing.length > 0 && <p className="mb-3 flex gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle size={17} className="mt-0.5 shrink-0" />{`Could not read: ${missing.map(([, l]) => l.toLowerCase()).join(', ')}. Type ${missing.length === 1 ? 'it' : 'them'} in the form.`}</p>}
                <div className="flex flex-wrap justify-end gap-2">
                  <button type="button" onClick={reset} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold"><RotateCcw size={16} />Try another photo</button>
                  <button type="button" onClick={() => { onUse(found, file); setOpen(false) }} className="min-h-[44px] rounded-lg bg-[#0E1A2B] px-4 text-sm font-semibold text-white">Use these details</button>
                </div>
              </>
            )}

            {phase === 'failed' && (
              <>
                <p className="mb-3 flex gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle size={17} className="mt-0.5 shrink-0" />{found.error || 'Nothing could be read from this photo. Try a sharper photo in better light, or type the details by hand.'}</p>
                <div className="flex flex-wrap justify-end gap-2">
                  <button type="button" onClick={() => setOpen(false)} className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold">Type by hand</button>
                  <button type="button" onClick={reset} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#0E1A2B] px-4 text-sm font-semibold text-white"><RotateCcw size={16} />Try another photo</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
