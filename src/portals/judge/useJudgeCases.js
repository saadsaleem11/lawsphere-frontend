import { useCaseFile } from '../../context/CaseFileContext'

const day = (iso) => (iso || '').slice(0, 10)
const sizeKb = (s = '') => {
  const n = parseFloat(s)
  if (Number.isNaN(n)) return 0
  return /MB/i.test(s) ? Math.round(n * 1024) : Math.round(n)
}
const typeOf = (text = '') =>
  /judgment/i.test(text) ? 'Judgment'
    : /order/i.test(text) ? 'Order'
      : /hearing/i.test(text) ? 'Hearing'
        : /registered|submitted|opened|created/i.test(text) ? 'Filed'
          : 'Note'

// The judge's cases from the shared case file, in the shape the documents and history pages use.
export function useJudgeCases() {
  const cf = useCaseFile()
  const cases = cf.judgeCases().map((c) => ({
    id: c.id,
    number: c.links?.find((l) => l.kind === 'Court')?.number || c.id,
    title: c.title,
    type: c.type,
    status: c.stage === 'Judgment' || c.stage === 'Closed' ? 'Decided' : c.stage,
    nextHearing: c.nextHearing,
    documents: [
      ...(c.docs || []).map((d) => ({
        id: d.id, name: d.name, kind: d.fromClient ? 'From client' : 'Filed by counsel',
        filedBy: d.by, date: day(d.at), sizeKb: sizeKb(d.size), at: d.at, v: d.v, size: d.size, docId: d.id,
      })),
      // Police and forensic submissions are documents of the case too; their text is stored, so they open in full.
      ...cf.subsFor(c.id).filter((s) => s.status !== 'Draft').map((s) => {
        const v = cf.latest(s)
        return {
          id: s.id, name: s.title, kind: s.source === 'forensic' ? 'Forensic report' : s.kind === 'Witness statement' ? 'Police: witness statement' : 'Police: investigation report',
          filedBy: s.by.name, date: day(s.updatedAt), sizeKb: 0, at: s.updatedAt, v: s.versions.length, body: v.body, attachment: v.fileName,
        }
      }),
    ],
    history: (c.timeline || []).map((e) => ({ id: e.id, date: day(e.at), type: typeOf(e.text), text: e.text, who: e.who })),
  }))
  return { cases, addNote: cf.addNote }
}
