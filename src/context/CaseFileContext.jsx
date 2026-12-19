import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { addDays } from '../utils/dates'

// One shared, assignment-based case file for police, forensic, judge and admin.
// Every record hangs off an internal LawSphere Case ID (e.g. LS-2026-0014).
// FIR and court numbers are separate official references linked to that ID.

const Ctx = createContext(null)
const KEY = 'ls_casefile_v1'

export const SUB_STATUSES = ['Draft', 'Submitted', 'Under Review', 'Clarification Requested', 'Resubmitted', 'Accepted']
export const REQ_STATUSES = ['Assigned', 'Evidence received', 'In examination', 'Report submitted', 'Clarification requested', 'Completed']
export const EXAM_TYPES = ['DNA profiling', 'Fingerprints', 'Post-mortem', 'Document examination', 'Digital forensics', 'Blood grouping', 'Ballistics']

export const OFFICERS = [
  { email: 'police@lawsphere.pk', name: 'Insp. Bilal', station: 'PS City, Rawalpindi' },
  { email: 'si.ahmed@lawsphere.pk', name: 'SI Ahmed', station: 'PS Saddar, Rawalpindi' },
]
export const LAB_STAFF = [
  { email: 'forensic@lawsphere.pk', name: 'Dr. Sana', lab: 'Punjab Forensic Science Agency' },
]

const now = () => new Date().toISOString()
const at = (daysAgo, hour = 10) => {
  const d = new Date(`${addDays(-daysAgo)}T00:00:00`)
  d.setHours(hour, 15)
  return d.toISOString()
}
const uid = (p) => `${p}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`

function seed() {
  const bilal = { name: 'Insp. Bilal', email: 'police@lawsphere.pk', role: 'police' }
  const ahmed = { name: 'SI Ahmed', email: 'si.ahmed@lawsphere.pk', role: 'police' }
  const sana = { name: 'Dr. Sana', email: 'forensic@lawsphere.pk', role: 'forensic' }
  const judge = { name: 'Justice Raza', email: 'judge@lawsphere.pk', role: 'judge' }
  const admin = { name: 'System Admin', email: 'admin@lawsphere.pk', role: 'admin' }

  return {
    cases: [
      {
        id: 'LS-2026-0014', title: 'State v. Usman Ghani', type: 'Criminal',
        summary: 'Armed robbery at Main Bazaar. The accused is in custody and has applied for bail.',
        links: [
          { id: 1, kind: 'FIR', number: 'FIR-112/2026', station: 'PS City, Rawalpindi', year: 2026, verifiedBy: 'System Admin', at: at(30) },
          { id: 2, kind: 'Court', number: 'CR-2026-014', court: 'Sessions Court, Rawalpindi', year: 2026, verifiedBy: 'System Admin', at: at(20) },
        ],
        officer: 'police@lawsphere.pk',
        instructions: 'Submit statements of the complainant and the two eyewitnesses, and the final investigation report, before the bail hearing.',
        createdBy: admin, createdAt: at(30), status: 'Open',
      },
      {
        id: 'LS-2026-0022', title: 'State v. Waqas Anwar', type: 'Criminal',
        summary: 'Murder at Satellite Town. A blood-stained knife was recovered and sent for DNA examination on the court’s direction.',
        links: [
          { id: 3, kind: 'FIR', number: 'FIR-118/2026', station: 'PS City, Rawalpindi', year: 2026, verifiedBy: 'System Admin', at: at(20) },
          { id: 4, kind: 'Court', number: 'CR-2026-022', court: 'Sessions Court, Rawalpindi', year: 2026, verifiedBy: 'System Admin', at: at(15) },
        ],
        officer: 'police@lawsphere.pk',
        instructions: 'Record statements of eyewitnesses and submit the investigation report with the site plan details.',
        createdBy: admin, createdAt: at(20), status: 'Open',
      },
      {
        id: 'LS-2026-0009', title: 'State v. Kashif Mirza', type: 'Criminal',
        summary: 'Online investment fraud. Phone of the accused examined for chats and transfers.',
        links: [{ id: 5, kind: 'FIR', number: 'FIR-097/2026', station: 'PS Saddar, Rawalpindi', year: 2026, verifiedBy: 'System Admin', at: at(70) }],
        officer: 'si.ahmed@lawsphere.pk',
        instructions: 'Submit the investigation report with the bank transfer records.',
        createdBy: admin, createdAt: at(70), status: 'Open',
      },
    ],
    submissions: [
      {
        id: 'S-1', caseId: 'LS-2026-0014', source: 'police', kind: 'Witness statement', by: bilal,
        title: 'Statement of Farhan Qureshi (complainant)', refNo: 'WS-112-01', status: 'Accepted',
        versions: [{ v: 1, at: at(25), title: 'Statement of Farhan Qureshi (complainant)', body: 'Two men on a black motorcycle stopped me near Main Bazaar at about 9 pm and took my phone and Rs. 45,000 at gunpoint. I identified one of them as the accused at the police station.', fileName: 'statement-farhan-qureshi.pdf', note: '' }],
        createdAt: at(25), updatedAt: at(18),
      },
      {
        id: 'S-2', caseId: 'LS-2026-0014', source: 'police', kind: 'Investigation report', by: bilal,
        title: 'Investigation report (draft)', refNo: 'IR-112-01', status: 'Draft',
        versions: [{ v: 1, at: at(2), title: 'Investigation report (draft)', body: 'CCTV footage from a shop in Main Bazaar was collected. Recovery of the motorcycle is pending.', fileName: '', note: '' }],
        createdAt: at(2), updatedAt: at(2),
      },
      {
        id: 'S-3', caseId: 'LS-2026-0022', source: 'police', kind: 'Witness statement', by: bilal,
        title: 'Statement of Muhammad Aslam (eyewitness)', refNo: 'WS-118-01', status: 'Clarification Requested',
        versions: [{ v: 1, at: at(12), title: 'Statement of Muhammad Aslam (eyewitness)', body: 'I heard shouting late at night and saw a man running away from Street 4.', fileName: 'statement-m-aslam.pdf', note: '' }],
        createdAt: at(12), updatedAt: at(3),
      },
      {
        id: 'S-4', caseId: 'LS-2026-0022', source: 'police', kind: 'Investigation report', by: bilal,
        title: 'Investigation report with site plan', refNo: 'IR-118-01', status: 'Under Review',
        versions: [{ v: 1, at: at(9), title: 'Investigation report with site plan', body: 'Scene inspected, site plan prepared, knife recovered and sealed. Accused arrested on the following day.', fileName: 'investigation-report-118.pdf', note: '' }],
        createdAt: at(9), updatedAt: at(9),
      },
      {
        id: 'S-5', caseId: 'LS-2026-0009', source: 'forensic', kind: 'Forensic report', examType: 'Digital forensics', requestId: 'FR-2026-003', by: sana,
        title: 'Digital forensics report: accused’s phone', refNo: 'PFSA-R-0088', status: 'Accepted',
        versions: [{ v: 1, at: at(44), title: 'Digital forensics report: accused’s phone', body: 'Chats and bank transfer screenshots recovered from the phone match the complaint.', fileName: 'pfsa-report-0088.pdf', note: '' }],
        createdAt: at(44), updatedAt: at(40),
      },
      {
        id: 'S-6', caseId: 'LS-2026-0009', source: 'police', kind: 'Investigation report', by: ahmed,
        title: 'Final investigation report', refNo: 'IR-097-02', status: 'Submitted',
        versions: [{ v: 1, at: at(21), title: 'Final investigation report', body: 'Investigation completed. Challan prepared.', fileName: 'final-report-097.pdf', note: '' }],
        createdAt: at(21), updatedAt: at(21),
      },
    ],
    requests: [
      {
        id: 'FR-2026-007', caseId: 'LS-2026-0022', exam: 'DNA profiling',
        requestedBy: judge, authority: 'Court order in CR-2026-022', date: at(18),
        assignedTo: 'forensic@lawsphere.pk', status: 'In examination', due: addDays(3),
        evidence: [
          { code: 'EV-2026-014', item: 'Blood-stained knife', seal: 'Seal PS-City-0141, intact', condition: 'Sealed parcel, intact', received: true },
          { code: 'EV-2026-015', item: 'Clothes of the deceased', seal: '', condition: '', received: false },
        ],
        custody: [
          { id: 1, at: at(18, 11), code: 'EV-2026-014', from: 'PS City store room', to: 'Punjab Forensic Science Agency', by: 'Insp. Bilal', note: 'Sent under court direction.' },
          { id: 2, at: at(17, 9), code: 'EV-2026-014', from: 'Courier', to: 'Lab evidence room', by: 'Dr. Sana', note: 'Received sealed. Lab no. PFSA-2026-0141.' },
        ],
        findings: [{ id: 1, at: at(4), by: 'Dr. Sana', text: 'Human blood detected on the blade and handle. DNA extraction completed; comparison pending.' }],
      },
      {
        id: 'FR-2026-003', caseId: 'LS-2026-0009', exam: 'Digital forensics',
        requestedBy: ahmed, authority: 'Magistrate permission No. 44/2026', date: at(60),
        assignedTo: 'forensic@lawsphere.pk', status: 'Completed', due: addDays(-45),
        evidence: [{ code: 'EV-2026-009', item: 'Mobile phone of the accused', seal: 'Seal PS-Saddar-0090, intact', condition: 'Powered off, screen cracked', received: true }],
        custody: [
          { id: 3, at: at(60), code: 'EV-2026-009', from: 'PS Saddar store room', to: 'Punjab Forensic Science Agency', by: 'SI Ahmed', note: '' },
          { id: 4, at: at(58), code: 'EV-2026-009', from: 'Courier', to: 'Lab evidence room', by: 'Dr. Sana', note: 'Received sealed.' },
          { id: 5, at: at(40), code: 'EV-2026-009', from: 'Lab evidence room', to: 'PS Saddar store room', by: 'Dr. Sana', note: 'Returned after examination.' },
        ],
        findings: [{ id: 2, at: at(46), by: 'Dr. Sana', text: 'Chats and transfer screenshots recovered.' }],
      },
    ],
    clarifications: [
      {
        id: 'C-1', caseId: 'LS-2026-0022', targetRole: 'police', submissionId: 'S-3', requestId: null,
        from: judge, question: 'Please state the exact time the witness saw the man running, and whether he could identify him.',
        at: at(3), status: 'Open', reply: '', repliedAt: null, repliedBy: null,
      },
    ],
    audit: [
      { id: 1, at: at(30), actor: 'System Admin', action: 'Created case', target: 'LS-2026-0014' },
      { id: 2, at: at(30), actor: 'System Admin', action: 'Assigned to Insp. Bilal', target: 'LS-2026-0014' },
      { id: 3, at: at(18), actor: 'Justice Raza', action: 'Ordered forensic examination', target: 'FR-2026-007' },
      { id: 4, at: at(3), actor: 'Justice Raza', action: 'Requested clarification', target: 'S-3' },
    ],
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : seed()
  } catch {
    return seed()
  }
}

export function CaseFileProvider({ children }) {
  const { user } = useAuth()
  const [db, setDb] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db))
    } catch {
      // storage unavailable, data lives in memory only
    }
  }, [db])

  const actor = user ? { name: user.name, email: user.email, role: user.role } : { name: 'Unknown', email: '', role: '' }
  const entry = (action, target) => ({ id: Date.now() + Math.random(), at: now(), actor: actor.name, action, target })
  const change = (fn, action, target) => setDb((d) => ({ ...fn(d), audit: [entry(action, target), ...d.audit] }))

  // ── Lookups ──
  const caseById = (id) => db.cases.find((c) => c.id === id)
  const caseByCourtNo = (no) => db.cases.find((c) => c.links.some((l) => l.kind === 'Court' && l.number === no))
  const ref = (c, kind) => c?.links.filter((l) => l.kind === kind).map((l) => l.number).join(', ') || '—'
  const myCases = () => db.cases.filter((c) => c.officer === user?.email)
  const myRequests = () => db.requests.filter((r) => r.assignedTo === user?.email)
  const subsFor = (caseId) => db.submissions.filter((s) => s.caseId === caseId)
  const latest = (s) => s.versions[s.versions.length - 1]

  // ── Admin: cases, links, assignment ──
  function createCase({ title, type, summary, officer, instructions, fir, court }) {
    const year = new Date().getFullYear()
    const n = Math.max(0, ...db.cases.map((c) => Number(c.id.split('-').pop()) || 0)) + 1
    const id = `LS-${year}-${String(n).padStart(4, '0')}`
    const links = []
    if (fir?.number) links.push({ id: Date.now(), kind: 'FIR', ...fir, verifiedBy: actor.name, at: now() })
    if (court?.number) links.push({ id: Date.now() + 1, kind: 'Court', ...court, verifiedBy: actor.name, at: now() })
    change((d) => ({ ...d, cases: [{ id, title, type, summary, links, officer, instructions, createdBy: actor, createdAt: now(), status: 'Open' }, ...d.cases] }), 'Created case', id)
    return id
  }
  const addLink = (caseId, link) =>
    change((d) => ({ ...d, cases: d.cases.map((c) => (c.id === caseId ? { ...c, links: [...c.links, { id: Date.now(), ...link, verifiedBy: actor.name, at: now() }] } : c)) }), `Linked ${link.kind} ${link.number}`, caseId)
  const removeLink = (caseId, linkId) =>
    change((d) => ({ ...d, cases: d.cases.map((c) => (c.id === caseId ? { ...c, links: c.links.filter((l) => l.id !== linkId) } : c)) }), 'Removed a reference link', caseId)
  const assign = (caseId, officer, instructions) =>
    change((d) => ({ ...d, cases: d.cases.map((c) => (c.id === caseId ? { ...c, officer, instructions } : c)) }), `Assigned to ${OFFICERS.find((o) => o.email === officer)?.name || officer}`, caseId)

  // ── Police / forensic submissions (never overwritten once submitted) ──
  function saveSubmission({ id, caseId, kind, title, body, fileName, refNo, examType, requestId, note }, submit) {
    const version = { title, body, fileName: fileName || '', note: note || '', at: now() }
    if (!id) {
      const newId = uid('S')
      const s = {
        id: newId, caseId, source: actor.role, kind, by: actor, title, refNo: refNo || '', examType, requestId,
        status: submit ? 'Submitted' : 'Draft', versions: [{ v: 1, ...version }], createdAt: now(), updatedAt: now(),
      }
      change((d) => ({
        ...d,
        submissions: [s, ...d.submissions],
        requests: requestId && submit ? d.requests.map((r) => (r.id === requestId ? { ...r, status: 'Report submitted' } : r)) : d.requests,
      }), submit ? `Submitted ${kind.toLowerCase()}` : `Saved draft ${kind.toLowerCase()}`, newId)
      return newId
    }
    change((d) => ({
      ...d,
      submissions: d.submissions.map((s) => {
        if (s.id !== id) return s
        if (s.status === 'Draft') {
          // A draft can be edited in place.
          const vs = [...s.versions.slice(0, -1), { v: s.versions.length, ...version }]
          return { ...s, title, refNo: refNo || s.refNo, versions: vs, status: submit ? 'Submitted' : 'Draft', updatedAt: now() }
        }
        // A submitted record gets a new version; the earlier one stays in history.
        return { ...s, title, refNo: refNo || s.refNo, versions: [...s.versions, { v: s.versions.length + 1, ...version }], status: 'Resubmitted', updatedAt: now() }
      }),
      requests: requestId && submit ? d.requests.map((r) => (r.id === requestId ? { ...r, status: 'Report submitted' } : r)) : d.requests,
    }), submit ? 'Submitted new version' : 'Updated draft', id)
    return id
  }
  const setSubmissionStatus = (id, status) =>
    change((d) => ({ ...d, submissions: d.submissions.map((s) => (s.id === id ? { ...s, status, updatedAt: now() } : s)) }), `Marked ${status}`, id)

  // ── Forensic requests ──
  function createRequest({ caseId, exam, authority, evidence, assignedTo }) {
    const year = new Date().getFullYear()
    const n = Math.max(0, ...db.requests.map((r) => Number(r.id.split('-').pop()) || 0)) + 1
    const id = `FR-${year}-${String(n).padStart(3, '0')}`
    const r = {
      id, caseId, exam, authority, requestedBy: actor, date: now(), assignedTo, status: 'Assigned', due: addDays(14),
      evidence: evidence.map((e) => ({ ...e, seal: '', condition: '', received: false })), custody: [], findings: [],
    }
    change((d) => ({ ...d, requests: [r, ...d.requests] }), 'Ordered forensic examination', id)
    return id
  }
  const updateRequest = (id, fn, action) => change((d) => ({ ...d, requests: d.requests.map((r) => (r.id === id ? fn(r) : r)) }), action, id)
  const receiveEvidence = (id, code, { seal, condition, note }) =>
    updateRequest(id, (r) => ({
      ...r,
      status: r.status === 'Assigned' ? 'Evidence received' : r.status,
      evidence: r.evidence.map((e) => (e.code === code ? { ...e, seal, condition, received: true } : e)),
      custody: [...r.custody, { id: Date.now(), at: now(), code, from: 'Courier / police', to: 'Lab evidence room', by: actor.name, note: note || `Received. ${condition}` }],
    }), `Received evidence ${code}`)
  const transferEvidence = (id, code, { to, note }) =>
    updateRequest(id, (r) => {
      const last = [...r.custody].reverse().find((c) => c.code === code)
      return { ...r, custody: [...r.custody, { id: Date.now(), at: now(), code, from: last?.to || 'Lab evidence room', to, by: actor.name, note }] }
    }, `Transferred evidence ${code}`)
  const setRequestStatus = (id, status) => updateRequest(id, (r) => ({ ...r, status }), `Request marked ${status}`)
  const addFinding = (id, text) =>
    updateRequest(id, (r) => ({ ...r, status: r.status === 'Evidence received' || r.status === 'Assigned' ? 'In examination' : r.status, findings: [...r.findings, { id: Date.now(), at: now(), by: actor.name, text }] }), 'Recorded finding')

  // ── Clarifications ──
  function askClarification({ caseId, targetRole, submissionId, requestId, question }) {
    const id = uid('C')
    change((d) => ({
      ...d,
      clarifications: [{ id, caseId, targetRole, submissionId: submissionId || null, requestId: requestId || null, from: actor, question, at: now(), status: 'Open', reply: '', repliedAt: null, repliedBy: null }, ...d.clarifications],
      submissions: submissionId ? d.submissions.map((s) => (s.id === submissionId ? { ...s, status: 'Clarification Requested', updatedAt: now() } : s)) : d.submissions,
      requests: requestId && !submissionId ? d.requests.map((r) => (r.id === requestId ? { ...r, status: 'Clarification requested' } : r)) : d.requests,
    }), 'Requested clarification', submissionId || requestId || caseId)
  }
  const answerClarification = (id, reply) =>
    change((d) => ({ ...d, clarifications: d.clarifications.map((c) => (c.id === id ? { ...c, status: 'Answered', reply, repliedAt: now(), repliedBy: actor.name } : c)) }), 'Answered clarification', id)

  const logView = (target) => setDb((d) => ({ ...d, audit: [entry('Viewed', target), ...d.audit].slice(0, 500) }))

  return (
    <Ctx.Provider
      value={{
        ...db, user, caseById, caseByCourtNo, ref, myCases, myRequests, subsFor, latest,
        createCase, addLink, removeLink, assign,
        saveSubmission, setSubmissionStatus,
        createRequest, receiveEvidence, transferEvidence, setRequestStatus, addFinding,
        askClarification, answerClarification, logView,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export const useCaseFile = () => useContext(Ctx)
