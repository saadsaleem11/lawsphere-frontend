import { createContext, useContext, useEffect, useState } from 'react'
import { addDays, daysUntil, todayStr } from '../utils/dates'
import { usePoliceData } from './PoliceDataContext'

const Ctx = createContext(null)
const KEY = 'ls_forensic_lab'
const READ_KEY = 'ls_forensic_read'

const uid = () => Date.now() + Math.floor(Math.random() * 1000)
export const ANALYSTS = ['Dr. Sana', 'Mr. Faisal', 'Ms. Hira', 'Dr. Usman']
export const LAB_NAME = 'Punjab Forensic Science Agency'
export const STORE = 'Lab evidence room'

// Lab-side records, keyed by the police request id. The requests and evidence themselves
// live in PoliceDataContext, so both portals always see the same case.
function seed() {
  return {
    lab: {
      1: {
        received: addDays(-17), rejected: '', analyst: 'Dr. Sana', tests: ['DNA profiling', 'Blood grouping'], due: addDays(3), examStatus: 'In progress', notes: 'Blood stains on blade and handle.',
        items: { 1: { labNo: 'PFSA-2026-0141', condition: 'Sealed, intact', storage: 'Cold room A, shelf 2' } },
        report: null, releases: [],
      },
      2: {
        received: addDays(-58), rejected: '', analyst: 'Mr. Faisal', tests: ['Phone data extraction'], due: addDays(-45), examStatus: 'Completed', notes: '',
        items: {}, releases: [{ id: 1, to: 'Investigating officer (Police)', date: addDays(-44) }],
        report: { findings: 'Chats and bank transfer screenshots recovered from the phone.', conclusion: 'The recovered data matches the complaint.', status: 'Approved', comments: '', approvedBy: 'Dr. Usman', approvedOn: addDays(-45) },
      },
    },
    activity: [
      { id: 1, date: addDays(-17), text: 'FR-2026-007 received. 1 item registered.' },
      { id: 2, date: addDays(-16), text: 'FR-2026-007 assigned to Dr. Sana.' },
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

export function ForensicDataProvider({ children }) {
  const police = usePoliceData()
  const [db, setDb] = useState(() => load(KEY, seed))
  const [readIds, setReadIds] = useState(() => load(READ_KEY, () => []))

  useEffect(() => save(KEY, db), [db])
  useEffect(() => save(READ_KEY, readIds), [readIds])

  const labOf = (reqId) => db.lab[reqId] || null
  const evOf = (id) => police.evidence.find((e) => e.id === id)
  const firOf = police.firOf
  const note = (text) => setDb((d) => ({ ...d, activity: [{ id: uid(), date: todayStr(), text }, ...d.activity] }))
  const patchLab = (reqId, fn) => setDb((d) => ({ ...d, lab: { ...d.lab, [reqId]: { ...d.lab[reqId], ...fn(d.lab[reqId] || {}) } } }))

  // Every request, with its lab record and a single stage the lab pages can filter on.
  const cases = police.requests.map((r) => {
    const lab = labOf(r.id)
    let stage = 'New'
    if (!lab && r.status === 'Report ready') stage = 'Released' // finished earlier with the police demo button
    else if (lab?.rejected) stage = 'Rejected'
    else if (lab?.releases?.length) stage = 'Released'
    else if (lab?.report?.status === 'Approved') stage = 'Approved'
    else if (lab?.report) stage = 'Reporting'
    else if (lab?.received) stage = 'Examination'
    return { ...r, lab, stage }
  })
  const caseOf = (reqId) => cases.find((c) => c.id === reqId)

  // Next lab number, for example PFSA-2026-0142.
  const nextLabNo = () => {
    const nums = Object.values(db.lab).flatMap((l) => Object.values(l.items || {}).map((i) => Number(i.labNo.split('-').pop()) || 0))
    return `PFSA-${new Date().getFullYear()}-${String(Math.max(140, ...nums) + 1).padStart(4, '0')}`
  }

  function receive(req, conditions) {
    const first = nextLabNo()
    const base = Number(first.split('-').pop())
    const items = {}
    req.evidenceIds.forEach((id, i) => {
      items[id] = { labNo: `PFSA-${new Date().getFullYear()}-${String(base + i).padStart(4, '0')}`, condition: conditions[id] || 'Sealed, intact', storage: STORE }
      police.update('evidence', id, (x) => ({
        custody: [...x.custody, { id: uid() + i, date: todayStr(), from: `${req.lab} (reception)`, to: STORE, note: `Received by lab. Condition: ${items[id].condition}.` }],
      }))
    })
    setDb((d) => ({ ...d, lab: { ...d.lab, [req.id]: { received: todayStr(), rejected: '', analyst: '', tests: [], due: addDays(14), examStatus: 'Not started', notes: '', items, report: null, releases: [] } } }))
    police.update('requests', req.id, { status: 'Received' })
    police.log(req.firId, 'Forensic', `${req.code} received by ${req.lab}.`)
    note(`${req.code} received. ${req.evidenceIds.length} item${req.evidenceIds.length === 1 ? '' : 's'} registered.`)
  }

  function reject(req, reason) {
    setDb((d) => ({ ...d, lab: { ...d.lab, [req.id]: { ...(d.lab[req.id] || {}), rejected: reason, items: {}, releases: [] } } }))
    police.update('requests', req.id, { status: 'Submitted', report: `Returned by the lab: ${reason}` })
    police.log(req.firId, 'Forensic', `${req.code} returned by the lab: ${reason}`)
    note(`${req.code} returned to the police: ${reason}`)
  }

  function assign(req, { analyst, tests, due }) {
    patchLab(req.id, () => ({ analyst, tests, due }))
    note(`${req.code} assigned to ${analyst}.`)
  }

  function setExamStatus(req, status) {
    patchLab(req.id, () => ({ examStatus: status }))
    if (status === 'In progress') police.update('requests', req.id, { status: 'Under examination' })
    police.log(req.firId, 'Forensic', `${req.code}: examination ${status.toLowerCase()}.`)
    note(`${req.code}: examination ${status.toLowerCase()}.`)
  }

  function saveReport(req, report, submit) {
    patchLab(req.id, (l) => ({ report: { ...(l.report || {}), ...report, status: submit ? 'In review' : 'Draft', comments: submit ? '' : l.report?.comments || '' } }))
    note(`${req.code}: report ${submit ? 'submitted for review' : 'draft saved'}.`)
  }

  function review(req, approve, comments, reviewer) {
    patchLab(req.id, (l) => ({
      report: { ...l.report, status: approve ? 'Approved' : 'Returned for changes', comments, approvedBy: approve ? reviewer : '', approvedOn: approve ? todayStr() : '' },
      examStatus: approve ? 'Completed' : l.examStatus,
    }))
    note(`${req.code}: report ${approve ? `approved by ${reviewer}` : 'returned for changes'}.`)
  }

  function release(req, to) {
    const l = labOf(req.id)
    patchLab(req.id, (x) => ({ releases: [...(x.releases || []), { id: uid(), to, date: todayStr() }] }))
    if (to.includes('Police')) {
      police.update('requests', req.id, { status: 'Report ready', report: `${l.report.findings} Conclusion: ${l.report.conclusion}` })
      police.log(req.firId, 'Forensic', `${req.code}: forensic report received from ${req.lab}.`)
    }
    note(`${req.code}: report released to ${to}.`)
  }

  function moveItem(req, evId, to, why) {
    const from = labOf(req.id)?.items?.[evId]?.storage || STORE
    patchLab(req.id, (l) => ({ items: { ...l.items, [evId]: { ...l.items[evId], storage: to } } }))
    police.update('evidence', evId, (x) => ({ custody: [...x.custody, { id: uid(), date: todayStr(), from, to, note: why }] }))
    note(`${evOf(evId)?.code}: moved to ${to}.`)
  }

  function returnItem(req, evId) {
    const from = labOf(req.id)?.items?.[evId]?.storage || STORE
    const to = `${firOf(req.firId)?.station || 'Police station'} (returned)`
    patchLab(req.id, (l) => ({ items: { ...l.items, [evId]: { ...l.items[evId], storage: 'Returned', returned: todayStr() } } }))
    police.update('evidence', evId, (x) => ({
      status: 'Returned', location: to,
      custody: [...x.custody, { id: uid(), date: todayStr(), from, to, note: 'Returned to the police after examination.' }],
    }))
    police.log(req.firId, 'Evidence', `${evOf(evId)?.code} returned by the lab.`)
    note(`${evOf(evId)?.code}: returned to the police.`)
  }

  // Notifications are worked out from the data, so they stay in step with it.
  const notifications = [
    ...cases.filter((c) => c.stage === 'New').map((c) => ({ id: `new-${c.id}`, type: 'request', title: 'New examination request', text: `${c.code} · ${c.exam}`, date: c.sent, link: '/forensic/requests' })),
    ...cases
      .filter((c) => c.stage === 'Examination' && c.lab.due && daysUntil(c.lab.due) <= 3)
      .map((c) => {
        const d = daysUntil(c.lab.due)
        return { id: `due-${c.id}-${c.lab.due}`, type: d < 0 ? 'overdue' : 'due', title: d < 0 ? `Examination ${-d} day${d === -1 ? '' : 's'} overdue` : d === 0 ? 'Examination due today' : `Examination due in ${d} day${d === 1 ? '' : 's'}`, text: `${c.code} · ${c.lab.analyst || 'Not assigned'}`, date: c.lab.due, link: '/forensic/examinations' }
      }),
    ...cases.filter((c) => c.lab?.report?.status === 'In review').map((c) => ({ id: `rev-${c.id}`, type: 'review', title: 'Report waiting for approval', text: `${c.code} · ${c.exam}`, date: todayStr(), link: '/forensic/review' })),
    ...cases.filter((c) => c.stage === 'Approved').map((c) => ({ id: `rel-${c.id}`, type: 'release', title: 'Approved report not yet released', text: `${c.code} · ${c.exam}`, date: c.lab.report.approvedOn, link: '/forensic/sharing' })),
  ].map((n) => ({ ...n, read: readIds.includes(n.id) }))

  const unread = notifications.filter((n) => !n.read).length
  const markRead = (id) => setReadIds((l) => (l.includes(id) ? l : [...l, id]))
  const markAllRead = () => setReadIds((l) => [...new Set([...l, ...notifications.map((n) => n.id)])])

  return (
    <Ctx.Provider
      value={{
        cases, caseOf, labOf, evOf, firOf, activity: db.activity,
        receive, reject, assign, setExamStatus, saveReport, review, release, moveItem, returnItem,
        notifications, unread, markRead, markAllRead,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export const useForensicData = () => useContext(Ctx)