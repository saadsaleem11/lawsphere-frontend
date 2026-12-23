import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import Modal from './Modal'
import { EXAM_TYPES, LAB_STAFF } from '../context/CaseFileContext'

const inputCls = 'mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm'
const blank = () => ({ code: '', item: '', seal: '', docId: null })

// The one form for forensic work, filled by whoever has the evidence (lawyer or police).
// mode "send": police send straight to the lab. mode "ask": the court is asked to order it.
// docs: case documents the person may attach as items (lawyer only).
export default function ForensicRequestForm({ mode, caseTitle, docs = [], initial, onSubmit, onClose }) {
  const [exam, setExam] = useState(initial?.exam || EXAM_TYPES[0])
  const [reason, setReason] = useState(initial?.reason || '')
  const [items, setItems] = useState(initial?.items?.length ? initial.items.map((e) => ({ ...blank(), ...e })) : [blank()])
  const [error, setError] = useState('')

  const set = (i, k, v) => setItems((xs) => xs.map((x, j) => (j === i ? { ...x, [k]: v } : x)))
  const pickDoc = (d) => {
    if (items.some((x) => x.docId === d.id)) return
    const n = items.filter((x) => x.code || x.item).length + 1
    const row = { ...blank(), code: `EX-${n}`, item: `${d.name} (case document, version ${d.v || 1})`, docId: d.id }
    setItems((xs) => [...xs.filter((x) => x.code || x.item), row])
  }

  function submit() {
    const filled = items.filter((x) => x.code.trim() || x.item.trim())
    if (!filled.length) return setError('Add at least one evidence item.')
    if (filled.some((x) => !x.code.trim() || !x.item.trim())) return setError('Each item needs a code and a description.')
    if (mode === 'send' && filled.some((x) => !x.seal.trim())) return setError('Enter the seal number of each item you are sending.')
    if (reason.trim().length < 15) return setError(mode === 'ask' ? 'Explain to the court why the examination is needed.' : 'Write what the lab should find out.')
    onSubmit({ exam, reason: reason.trim(), items: filled, lab: LAB_STAFF[0].lab })
  }

  const title = initial ? 'Fix and send again' : mode === 'send' ? 'Send evidence to forensic' : 'Ask the court for a forensic examination'

  return (
    <Modal title={title} onClose={onClose} wide>
      <div className="space-y-4">
        <p className="rounded-lg bg-[#FBF6EA] px-3 py-2 text-xs text-slate-700">
          {mode === 'send'
            ? <><span>{`Goes straight to ${LAB_STAFF[0].lab}.`}</span> <span>The judge of this case is told automatically:</span> <strong>{caseTitle}</strong></>
            : <><span>Goes to the judge of this case for approval:</span> <strong>{caseTitle}</strong>. <span>The judge only approves or asks for changes, so write every detail here.</span></>}
        </p>

        <label className="block text-sm font-medium">
          Examination needed
          <select value={exam} onChange={(e) => setExam(e.target.value)} className={inputCls}>
            {EXAM_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>

        <fieldset>
          <legend className="text-sm font-medium">Evidence items</legend>
          {docs.length > 0 && (
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-600">Add from this case’s documents:</span>
              {docs.map((d) => (
                <button key={d.id} type="button" onClick={() => pickDoc(d)} disabled={items.some((x) => x.docId === d.id)} className="rounded-full border border-slate-300 px-2.5 py-1 hover:bg-[#FBF6EA] disabled:opacity-50">
                  {d.name}
                </button>
              ))}
            </div>
          )}
          <div className="mt-2 space-y-2">
            {items.map((x, i) => (
              <div key={i} className="grid gap-2 rounded-lg border border-slate-200 p-2 sm:grid-cols-[110px_1fr_auto]">
                <input aria-label={`Item ${i + 1} code`} placeholder="Code, e.g. EV-2026-016" value={x.code} onChange={(e) => set(i, 'code', e.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-2 text-sm" />
                <div className="grid gap-2">
                  <input aria-label={`Item ${i + 1} description`} placeholder="What it is, where and when it was taken" value={x.item} onChange={(e) => set(i, 'item', e.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-2 text-sm" />
                  {mode === 'send' && <input aria-label={`Item ${i + 1} seal`} placeholder="Seal number, e.g. Seal PS-City-0152" value={x.seal} onChange={(e) => set(i, 'seal', e.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-2 text-sm" />}
                </div>
                <button type="button" aria-label={`Remove item ${i + 1}`} onClick={() => setItems((xs) => (xs.length > 1 ? xs.filter((_, j) => j !== i) : [blank()]))} className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setItems((xs) => [...xs, blank()])} className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[#9C7A33] hover:bg-[#FBF6EA]">
            <Plus size={16} /> Add another item
          </button>
        </fieldset>

        <label className="block text-sm font-medium">
          {mode === 'ask' ? 'Why the court should order it' : 'What the lab should find out'}
          <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" placeholder={mode === 'ask' ? 'e.g. The defence disputes the signature on the recovery memo.' : 'e.g. Whether the blood on the knife matches the deceased.'} />
        </label>

        <p className="text-xs text-slate-600">Laboratory: {LAB_STAFF[0].lab}</p>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="min-h-[44px] rounded-lg border border-slate-300 px-4 text-sm font-semibold">Cancel</button>
          <button onClick={submit} className="min-h-[44px] rounded-lg bg-[#0E1A2B] px-4 text-sm font-semibold text-[#E3C98F]">
            {mode === 'send' ? 'Send to forensic' : initial ? 'Send again' : 'Send to the judge'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
