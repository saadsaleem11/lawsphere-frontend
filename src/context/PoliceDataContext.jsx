import { createContext, useContext, useEffect, useState } from 'react'
import { addDays, daysUntil, todayStr } from '../utils/dates'

const Ctx = createContext(null)
const KEY = 'ls_police_db'
const READ_KEY = 'ls_police_read'

const uid = () => Date.now() + Math.floor(Math.random() * 1000)

// Invented sample records. Dates are relative to today so the demo always looks current.
function seed() {
  return {
    firs: [
      { id: 1, number: 'FIR-112/2026', station: 'PS City, Rawalpindi', date: addDays(-34), offence: 'Robbery', sections: 'PPC 392', place: 'Main Bazaar', status: 'Under investigation', summary: 'Complainant reported that two persons on a motorcycle snatched his phone and cash at gunpoint.' },
      { id: 2, number: 'FIR-118/2026', station: 'PS City, Rawalpindi', date: addDays(-20), offence: 'Murder', sections: 'PPC 302', place: 'Street 4, Satellite Town', status: 'Under investigation', summary: 'A body was found with injuries. A blood-stained knife was recovered at the scene.' },
      { id: 3, number: 'FIR-121/2026', station: 'PS Saddar, Rawalpindi', date: addDays(-9), offence: 'Theft', sections: 'PPC 379', place: 'Saddar Market', status: 'Registered', summary: 'Theft of a parked car reported by the owner.' },
      { id: 4, number: 'FIR-097/2026', station: 'PS Saddar, Rawalpindi', date: addDays(-70), offence: 'Fraud', sections: 'PPC 420', place: 'Online', status: 'Challan submitted', summary: 'Complainant was cheated through a fake online investment scheme.' },
    ],
    investigations: [
      { id: 1, firId: 1, title: 'Main Bazaar robbery', officer: 'Insp. Bilal', status: 'Active', priority: 'High', started: addDays(-33), deadline: addDays(4) },
      { id: 2, firId: 2, title: 'Satellite Town murder', officer: 'Insp. Bilal', status: 'Active', priority: 'Urgent', started: addDays(-20), deadline: addDays(2) },
      { id: 3, firId: 3, title: 'Saddar car theft', officer: 'SI Ahmed', status: 'Open', priority: 'Normal', started: addDays(-8), deadline: addDays(12) },
      { id: 4, firId: 4, title: 'Online investment fraud', officer: 'SI Ahmed', status: 'Completed', priority: 'Normal', started: addDays(-69), deadline: addDays(-15) },
    ],
    persons: [
      { id: 1, firId: 1, name: 'Example Complainant A', role: 'Complainant', phone: '0300-0000001', status: '', statement: 'Two men on a black motorcycle took my phone and cash.' },
      { id: 2, firId: 1, name: 'Example Suspect B', role: 'Suspect', phone: '', status: 'At large', statement: '' },
      { id: 3, firId: 2, name: 'Example Witness C', role: 'Witness', phone: '0300-0000003', status: '', statement: 'I heard shouting at about 11 pm and saw a man running away.' },
      { id: 4, firId: 2, name: 'Example Accused D', role: 'Accused', phone: '', status: 'Arrested', statement: 'Denies the charge.' },
      { id: 5, firId: 4, name: 'Example Accused E', role: 'Accused', phone: '', status: 'On bail', statement: '' },
    ],
    evidence: [
      { id: 1, code: 'EV-2026-014', firId: 2, item: 'Blood-stained knife', type: 'Weapon', collectedBy: 'Insp. Bilal', collectedOn: addDays(-20), location: 'Punjab Forensic Science Agency', status: 'Sent to forensic',
        custody: [{ id: 1, date: addDays(-20), from: 'Crime scene', to: 'PS City store room', note: 'Sealed in a parcel.' }, { id: 2, date: addDays(-18), from: 'PS City store room', to: 'Punjab Forensic Science Agency', note: 'Sent with forensic request FR-2026-007.' }] },
      { id: 2, code: 'EV-2026-015', firId: 2, item: 'Clothes of the deceased', type: 'Biological', collectedBy: 'Insp. Bilal', collectedOn: addDays(-20), location: 'PS City store room', status: 'In custody',
        custody: [{ id: 3, date: addDays(-20), from: 'Crime scene', to: 'PS City store room', note: 'Sealed in a parcel.' }] },
      { id: 3, code: 'EV-2026-011', firId: 1, item: 'CCTV footage (USB drive)', type: 'Digital', collectedBy: 'Insp. Bilal', collectedOn: addDays(-30), location: 'PS City store room', status: 'In custody',
        custody: [{ id: 4, date: addDays(-30), from: 'Shop owner, Main Bazaar', to: 'PS City store room', note: 'Copied from the shop DVR.' }] },
    ],
    requests: [
      { id: 1, code: 'FR-2026-007', firId: 2, evidenceIds: [1], exam: 'DNA and blood grouping', lab: 'Punjab Forensic Science Agency', priority: 'Urgent', sent: addDays(-18), status: 'Under examination', report: '' },
      { id: 2, code: 'FR-2026-003', firId: 4, evidenceIds: [], exam: 'Digital forensics (phone)', lab: 'FIA Cyber Crime Lab', priority: 'Normal', sent: addDays(-60), status: 'Report ready', report: 'Chats and bank transfer screenshots recovered from the phone match the complaint.' },
    ],
    progress: [
      { id: 1, firId: 1, date: addDays(-34), type: 'FIR', text: 'FIR registered.' },
      { id: 2, firId: 1, date: addDays(-30), type: 'Evidence', text: 'CCTV footage collected from a shop in Main Bazaar.' },
      { id: 3, firId: 2, date: addDays(-20), type: 'FIR', text: 'FIR registered. Scene inspected and evidence collected.' },
      { id: 4, firId: 2, date: addDays(-19), type: 'Arrest', text: 'Accused D arrested.' },
      { id: 5, firId: 2, date: addDays(-18), type: 'Forensic', text: 'Knife sent for DNA examination (FR-2026-007).' },
      { id: 6, firId: 4, date: addDays(-70), type: 'FIR', text: 'FIR registered.' },
      { id: 7, firId: 4, date: addDays(-20), type: 'Challan', text: 'Challan submitted to the court.' },
    ],
    documents: [
      { id: 1, firId: 2, name: 'Site plan.pdf', kind: 'Site plan', date: addDays(-19), sizeKb: 640 },
      { id: 2, firId: 2, name: 'Post-mortem report.pdf', kind: 'Medical report', date: addDays(-17), sizeKb: 920 },
      { id: 3, firId: 4, name: 'Challan.pdf', kind: 'Challan', date: addDays(-20), sizeKb: 410 },
    ],
    shares: [
      { id: 1, firId: 4, recipient: 'Court', items: 'Challan and forensic report', date: addDays(-20), note: 'Submitted for trial.', status: 'Delivered' },
    ],
  }
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback()
  } catch {
    return fallback()
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage unavailable, data lives in memory only
  }
}

export function PoliceDataProvider({ children }) {
  const [db, setDb] = useState(() => load(KEY, seed))
  const [readIds, setReadIds] = useState(() => load(READ_KEY, () => []))

  useEffect(() => save(KEY, db), [db])
  useEffect(() => save(READ_KEY, readIds), [readIds])

  // Generic helpers: kind is one of firs, investigations, persons, evidence, requests, progress, documents, shares.
  const add = (kind, item) => {
    const full = { id: uid(), ...item }
    setDb((d) => ({ ...d, [kind]: [full, ...d[kind]] }))
    return full
  }
  const update = (kind, id, patch) =>
    setDb((d) => ({ ...d, [kind]: d[kind].map((x) => (x.id === id ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch) } : x)) }))
  const remove = (kind, id) => setDb((d) => ({ ...d, [kind]: d[kind].filter((x) => x.id !== id) }))
  const log = (firId, type, text) => add('progress', { firId, type, text, date: todayStr() })

  // Next running number for codes such as FIR-122/2026 or EV-2026-016.
  const next = (nums) => String(Math.max(0, ...nums.map((n) => Number(n) || 0)) + 1).padStart(3, '0')
  const year = new Date().getFullYear()
  const codes = {
    fir: () => `FIR-${next(db.firs.map((f) => f.number.split('-')[1]?.split('/')[0]))}/${year}`,
    evidence: () => `EV-${year}-${next(db.evidence.map((e) => e.code.split('-').pop()))}`,
    request: () => `FR-${year}-${next(db.requests.map((r) => r.code.split('-').pop()))}`,
  }
  const firOf = (id) => db.firs.find((f) => f.id === id)

  // Notifications are worked out from the data, so they stay in step with it.
  const notifications = [
    ...db.investigations
      .filter((i) => i.status !== 'Completed' && daysUntil(i.deadline) <= 7)
      .map((i) => {
        const d = daysUntil(i.deadline)
        return { id: `dl-${i.id}-${i.deadline}`, type: d < 0 ? 'overdue' : 'deadline', title: d < 0 ? `Deadline passed ${-d} day${d === -1 ? '' : 's'} ago` : d === 0 ? 'Deadline today' : `Deadline in ${d} day${d === 1 ? '' : 's'}`, text: `${i.title} · ${firOf(i.firId)?.number || ''}`, date: i.deadline, link: '/police/investigations' }
      }),
    ...db.requests
      .filter((r) => r.status === 'Report ready')
      .map((r) => ({ id: `rr-${r.id}`, type: 'report', title: 'Forensic report ready', text: `${r.code} · ${r.exam}`, date: r.sent, link: '/police/forensic' })),
    ...db.requests
      .filter((r) => r.status === 'Submitted' && daysUntil(r.sent) <= -3)
      .map((r) => ({ id: `rw-${r.id}`, type: 'waiting', title: 'Not yet received by the lab', text: `${r.code} · sent ${r.sent}`, date: r.sent, link: '/police/forensic' })),
  ].map((n) => ({ ...n, read: readIds.includes(n.id) }))

  const unread = notifications.filter((n) => !n.read).length
  const markRead = (id) => setReadIds((l) => (l.includes(id) ? l : [...l, id]))
  const markAllRead = () => setReadIds((l) => [...new Set([...l, ...notifications.map((n) => n.id)])])

  return (
    <Ctx.Provider value={{ ...db, add, update, remove, log, codes, firOf, notifications, unread, markRead, markAllRead }}>
      {children}
    </Ctx.Provider>
  )
}

export const usePoliceData = () => useContext(Ctx)