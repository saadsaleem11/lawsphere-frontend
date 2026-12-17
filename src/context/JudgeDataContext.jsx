import { createContext, useContext, useEffect, useState } from 'react'
import { addDays, daysUntil, todayStr } from '../utils/dates'

const Ctx = createContext(null)
const KEYS = { cases: 'ls_judge_cases', orders: 'ls_judge_orders', read: 'ls_judge_read' }

const uid = () => Date.now() + Math.floor(Math.random() * 1000)
const doc = (id, name, kind, by, ago, kb) => ({ id, name, kind, filedBy: by, date: addDays(-ago), sizeKb: kb })
const ev = (id, ago, type, text) => ({ id, date: addDays(-ago), type, text })

function seedCases() {
  return [
    {
      id: 1, number: 'CR-2026-014', title: 'State v. Example Party A', type: 'Criminal', status: 'Hearing scheduled',
      filed: addDays(-90), nextHearing: addDays(0), petitioner: 'State', respondent: 'Example Party A',
      summary: 'Bail application. The accused has been in custody since the case was filed.',
      documents: [doc(101, 'Bail application.pdf', 'Application', 'Counsel for the accused', 20, 420), doc(102, 'Police report.pdf', 'Evidence', 'Police', 18, 860), doc(103, 'Reply by prosecution.docx', 'Reply', 'Prosecution', 2, 95)],
      history: [ev(1, 90, 'Filed', 'Case filed and assigned to this court.'), ev(2, 45, 'Hearing', 'First hearing held. Reply sought from the prosecution.'), ev(3, 20, 'Order', 'Interim order: the accused remains in judicial custody.'), ev(4, 2, 'Note', 'Prosecution reply received.')],
    },
    {
      id: 2, number: 'CV-2026-031', title: 'Example Party B v. Example Party C', type: 'Civil', status: 'Hearing scheduled',
      filed: addDays(-60), nextHearing: addDays(1), petitioner: 'Example Party B', respondent: 'Example Party C',
      summary: 'Eviction petition for default in rent. The tenant disputes the arrears.',
      documents: [doc(201, 'Tenancy agreement.pdf', 'Evidence', 'Counsel for the petitioner', 55, 300), doc(202, 'Rent receipts.jpg', 'Evidence', 'Counsel for the respondent', 9, 1450)],
      history: [ev(5, 60, 'Filed', 'Petition filed.'), ev(6, 30, 'Hearing', 'Respondent appeared and asked for time to file a reply.'), ev(7, 9, 'Note', 'Rent receipts submitted by the respondent.')],
    },
    {
      id: 3, number: 'CR-2026-009', title: 'State v. Example Party D', type: 'Criminal', status: 'Reserved for judgment',
      filed: addDays(-150), nextHearing: '', petitioner: 'State', respondent: 'Example Party D',
      summary: 'Arguments concluded. Judgment reserved.',
      documents: [doc(301, 'Final arguments.docx', 'Application', 'Counsel for the accused', 12, 140)],
      history: [ev(8, 150, 'Filed', 'Case filed.'), ev(9, 40, 'Hearing', 'Evidence of the prosecution recorded.'), ev(10, 8, 'Note', 'Arguments heard from both sides. Judgment reserved.')],
    },
    {
      id: 4, number: 'CV-2025-208', title: 'Example Party E v. Example Party F', type: 'Civil', status: 'Pending',
      filed: addDays(-200), nextHearing: addDays(6), petitioner: 'Example Party E', respondent: 'Example Party F',
      summary: 'Recovery suit on a written contract.',
      documents: [doc(401, 'Plaint.pdf', 'Application', 'Counsel for the plaintiff', 200, 510)],
      history: [ev(11, 200, 'Filed', 'Suit filed.'), ev(12, 70, 'Hearing', 'Issues framed.')],
    },
    {
      id: 5, number: 'CR-2026-022', title: 'State v. Example Party G', type: 'Criminal', status: 'Hearing scheduled',
      filed: addDays(-35), nextHearing: addDays(3), petitioner: 'State', respondent: 'Example Party G',
      summary: 'Trial stage. A forensic report was submitted for the court to consider.',
      documents: [doc(501, 'Forensic report.pdf', 'Evidence', 'Forensic department', 1, 1230)],
      history: [ev(13, 35, 'Filed', 'Case filed.'), ev(14, 15, 'Hearing', 'Charge framed. Forensic report requested.'), ev(15, 1, 'Note', 'Forensic report received.')],
    },
    {
      id: 6, number: 'CV-2025-144', title: 'Example Party H v. Example Party I', type: 'Civil', status: 'Decided',
      filed: addDays(-320), nextHearing: '', petitioner: 'Example Party H', respondent: 'Example Party I',
      summary: 'Decided after a full trial.',
      documents: [doc(601, 'Written statement.pdf', 'Reply', 'Counsel for the defendant', 280, 380)],
      history: [ev(16, 320, 'Filed', 'Suit filed.'), ev(17, 10, 'Judgment', 'Judgment announced.')],
    },
  ]
}

function seedOrders() {
  return [
    { id: 1, caseId: 6, kind: 'Judgment', title: 'Judgment in CV-2025-144', text: 'The suit is decreed as prayed, with costs. Detailed reasons are recorded in the judgment file.', date: addDays(-10) },
    { id: 2, caseId: 1, kind: 'Interim order', title: 'Custody order', text: 'The accused shall remain in judicial custody until the next date of hearing.', date: addDays(-20) },
  ]
}

function load(key, seed) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : seed()
  } catch {
    return seed()
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage unavailable, data lives in memory only
  }
}

export function JudgeDataProvider({ children }) {
  const [cases, setCases] = useState(() => load(KEYS.cases, seedCases))
  const [orders, setOrders] = useState(() => load(KEYS.orders, seedOrders))
  const [readIds, setReadIds] = useState(() => load(KEYS.read, () => []))

  useEffect(() => save(KEYS.cases, cases), [cases])
  useEffect(() => save(KEYS.orders, orders), [orders])
  useEffect(() => save(KEYS.read, readIds), [readIds])

  const update = (id, fn) => setCases((l) => l.map((c) => (c.id === id ? fn(c) : c)))
  const event = (type, text) => ({ id: uid(), date: todayStr(), type, text })

  const setHearing = (id, date) =>
    update(id, (c) => ({
      ...c,
      nextHearing: date,
      status: c.status === 'Decided' ? c.status : date ? 'Hearing scheduled' : c.status,
      history: [...c.history, event('Hearing', date ? `Next hearing fixed for ${date}.` : 'Next hearing date cleared.')],
    }))

  const addNote = (id, text) => update(id, (c) => ({ ...c, history: [...c.history, event('Note', text)] }))

  const reserve = (id) =>
    update(id, (c) => ({ ...c, status: 'Reserved for judgment', nextHearing: '', history: [...c.history, event('Note', 'Judgment reserved.')] }))

  const issueOrder = ({ caseId, kind, title, text }) => {
    setOrders((l) => [{ id: uid(), caseId, kind, title, text, date: todayStr() }, ...l])
    update(caseId, (c) => ({
      ...c,
      status: kind === 'Judgment' ? 'Decided' : c.status,
      nextHearing: kind === 'Judgment' ? '' : c.nextHearing,
      history: [...c.history, event(kind === 'Judgment' ? 'Judgment' : 'Order', `${kind}: ${title}`)],
    }))
  }

  // Notifications are worked out from the cases, so they stay in step with the data.
  const live = cases.filter((c) => c.status !== 'Decided')
  const notifications = [
    ...live
      .filter((c) => c.nextHearing && daysUntil(c.nextHearing) >= 0 && daysUntil(c.nextHearing) <= 7)
      .sort((a, b) => a.nextHearing.localeCompare(b.nextHearing))
      .map((c) => {
        const d = daysUntil(c.nextHearing)
        return { id: `h-${c.id}-${c.nextHearing}`, type: 'hearing', title: `Hearing ${d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`}`, text: `${c.number} · ${c.title}`, date: c.nextHearing, link: `/judge/assigned/${c.id}` }
      }),
    ...live
      .filter((c) => c.status === 'Reserved for judgment')
      .map((c) => ({ id: `r-${c.id}`, type: 'judgment', title: 'Judgment awaited', text: `${c.number} · ${c.title}`, date: c.history.slice(-1)[0]?.date || todayStr(), link: `/judge/assigned/${c.id}` })),
    ...cases.flatMap((c) =>
      c.documents
        .filter((d) => d.date >= addDays(-7))
        .map((d) => ({ id: `d-${d.id}`, type: 'document', title: 'New document filed', text: `${d.name} · ${c.number}`, date: d.date, link: `/judge/assigned/${c.id}` })),
    ),
  ].map((n) => ({ ...n, read: readIds.includes(n.id) }))

  const unread = notifications.filter((n) => !n.read).length
  const markRead = (id) => setReadIds((l) => (l.includes(id) ? l : [...l, id]))
  const markAllRead = () => setReadIds((l) => [...new Set([...l, ...notifications.map((n) => n.id)])])

  return (
    <Ctx.Provider value={{ cases, orders, setHearing, addNote, reserve, issueOrder, notifications, unread, markRead, markAllRead }}>
      {children}
    </Ctx.Provider>
  )
}

export const useJudgeData = () => useContext(Ctx)