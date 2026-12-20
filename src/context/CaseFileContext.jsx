import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { addDays } from '../utils/dates'

// One shared case file for every portal: lawyer, client, admin, judge, police and forensic.
// Every record hangs off an internal LawSphere Case ID (e.g. LS-2026-0014).
// FIR and court numbers are separate references linked to that ID.
//
// Case workflow: Draft → Submitted → Registered → Hearing → Judgment → Closed
// Lawyer builds the case and submits it, the admin registers it, the judge holds
// hearings and decides it. The client follows the progress but never sees documents.

const Ctx = createContext(null)
const KEY = 'ls_casefile_v3'

export const STAGES = ['Draft', 'Submitted', 'Registered', 'Hearing', 'Judgment', 'Closed']
export const STAGE_HINT = {
  Draft: 'The lawyer is preparing the case',
  Submitted: 'Waiting for the court registry',
  Registered: 'Court number and judge allocated',
  Hearing: 'Hearings are going on',
  Judgment: 'The judge has decided the case',
  Closed: 'The case is finished',
}
export const JUDGES = [{ email: 'judge@lawsphere.pk', name: 'Justice Raza' }]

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
const nice = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
const uid = (p) => `${p}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`

function seed() {
  const bilal = { name: 'Insp. Bilal', email: 'police@lawsphere.pk', role: 'police' }
  const ahmed = { name: 'SI Ahmed', email: 'si.ahmed@lawsphere.pk', role: 'police' }
  const sana = { name: 'Dr. Sana', email: 'forensic@lawsphere.pk', role: 'forensic' }
  const judge = { name: 'Justice Raza', email: 'judge@lawsphere.pk', role: 'judge' }
  const admin = { name: 'System Admin', email: 'admin@lawsphere.pk', role: 'admin' }
  const ayesha = { name: 'Ayesha Khan', email: 'lawyer@lawsphere.pk' }
  const client1 = { name: 'Sana Riaz', email: 'client1@example.com' }
  const judgeRef = { name: 'Justice Raza', email: 'judge@lawsphere.pk' }
  const doc = (id, name, size, daysAgo, extra = {}) => ({ id, name, size, at: at(daysAgo), v: 1, police: false, forensic: false, by: 'Ayesha Khan', ...extra })
  const ev = (daysAgo, who, role, text, hour) => ({ id: `${daysAgo}-${hour || 10}-${text.length}`, at: at(daysAgo, hour), who, role, text })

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
        stage: 'Hearing', court: 'Sessions Court, Rawalpindi', lawyer: ayesha, client: { name: 'Usman Ghani', email: '' }, judge: judgeRef,
        nextHearing: addDays(3), from: 'Client request', stageDates: { Draft: at(30), Submitted: at(22), Registered: at(20), Hearing: at(18) },
        docs: [doc('D-1', 'FIR copy.pdf', '420 KB', 29, { police: true }), doc('D-2', 'Bail application.docx', '86 KB', 23, { v: 2 }), doc('D-3', 'Medical report of complainant.pdf', '610 KB', 21, { forensic: true })],
        timeline: [
          ev(18, 'Justice Raza', 'judge', 'First hearing held. Next hearing fixed', 11),
          ev(20, 'System Admin', 'admin', 'Registered the case as CR-2026-014 and allocated it to Justice Raza'),
          ev(22, 'Ayesha Khan', 'lawyer', 'Submitted the case to court with 3 documents', 17),
          ev(30, 'Ayesha Khan', 'lawyer', 'Opened the case after accepting the request', 12),
        ],
        orders: [{ id: 'O-1', at: at(18), kind: 'Order', title: 'Custody order', text: 'The accused shall remain in judicial custody until the next date.', by: 'Justice Raza' }],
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
        stage: 'Hearing', court: 'Sessions Court, Rawalpindi', lawyer: null, client: null, judge: judgeRef,
        nextHearing: addDays(1), from: 'Police (FIR)', stageDates: { Draft: at(20), Submitted: at(16), Registered: at(15), Hearing: at(14) },
        docs: [],
        timeline: [
          ev(14, 'Justice Raza', 'judge', 'Charge framed. Forensic report requested'),
          ev(15, 'System Admin', 'admin', 'Registered the case as CR-2026-022 and allocated it to Justice Raza'),
          ev(20, 'System Admin', 'admin', 'Created the case from FIR-118/2026'),
        ],
        orders: [],
      },
      {
        id: 'LS-2026-0009', title: 'State v. Kashif Mirza', type: 'Criminal',
        summary: 'Online investment fraud. Phone of the accused examined for chats and transfers.',
        links: [{ id: 5, kind: 'FIR', number: 'FIR-097/2026', station: 'PS Saddar, Rawalpindi', year: 2026, verifiedBy: 'System Admin', at: at(70) }],
        officer: 'si.ahmed@lawsphere.pk',
        instructions: 'Submit the investigation report with the bank transfer records.',
        createdBy: admin, createdAt: at(70), status: 'Open',
        stage: 'Submitted', court: 'Magistrate Court, Rawalpindi', lawyer: null, client: null, judge: null,
        nextHearing: '', from: 'Police (FIR)', stageDates: { Draft: at(70), Submitted: at(2) },
        docs: [],
        timeline: [
          ev(2, 'SI Ahmed', 'police', 'Final report (challan) sent to the court registry'),
          ev(70, 'System Admin', 'admin', 'Created the case from FIR-097/2026'),
        ],
        orders: [],
      },
      {
        id: 'LS-2026-0019', title: 'Riaz v. Malik Builders', type: 'Civil',
        summary: 'Recovery of Rs. 2.4 million paid for a flat that was never handed over.',
        links: [{ id: 6, kind: 'Court', number: 'CV-2026-031', court: 'Civil Court, Lahore', year: 2026, verifiedBy: 'System Admin', at: at(17) }],
        createdBy: admin, createdAt: at(21), status: 'Open',
        stage: 'Hearing', court: 'Civil Court, Lahore', lawyer: ayesha, client: client1, judge: judgeRef,
        nextHearing: addDays(9), from: 'Client request', stageDates: { Draft: at(21), Submitted: at(18), Registered: at(17), Hearing: at(7) },
        docs: [doc('D-4', 'Sale agreement.pdf', '1.1 MB', 20), doc('D-5', 'Payment receipts.jpg', '540 KB', 20), doc('D-6', 'Legal notice to builder.pdf', '210 KB', 19)],
        timeline: [
          ev(7, 'Justice Raza', 'judge', 'Evidence stage started. Next hearing fixed'),
          ev(17, 'System Admin', 'admin', 'Registered the case as CV-2026-031 and allocated it to Justice Raza'),
          ev(18, 'Ayesha Khan', 'lawyer', 'Submitted the case to court with 3 documents', 17),
          ev(21, 'Ayesha Khan', 'lawyer', 'Opened the case after accepting Sana Riaz’s request', 14),
        ],
        orders: [],
        messages: [
          { id: 'M-1', at: at(3, 9), from: 'client', who: 'Sana Riaz', text: 'Assalam o Alaikum. Do I need to come to court on the 28th?' },
          { id: 'M-2', at: at(3, 11), from: 'lawyer', who: 'Ayesha Khan', text: 'Wa Alaikum Assalam. Yes, please come by 9:30. Bring the original payment receipts.' },
        ],
      },
      {
        id: 'LS-2026-0031', title: 'Riaz v. Siddiqui', type: 'Civil',
        summary: 'Dispute over a security deposit for a rented shop.',
        links: [], createdBy: ayesha, createdAt: at(1), status: 'Open',
        stage: 'Draft', court: 'Civil Court, Islamabad', lawyer: ayesha, client: client1, judge: null,
        nextHearing: '', from: 'Client request', stageDates: { Draft: at(1) },
        docs: [doc('D-7', 'Plaint draft.docx', '72 KB', 0)],
        timeline: [ev(0, 'Ayesha Khan', 'lawyer', 'Uploaded Plaint draft.docx', 9), ev(1, 'Ayesha Khan', 'lawyer', 'Opened the case after accepting Sana Riaz’s request')],
        orders: [],
      },
      {
        id: 'LS-2026-0027', title: 'Khan v. Khan', type: 'Family',
        summary: 'Petition for maintenance and custody of two minor children.',
        links: [], createdBy: ayesha, createdAt: at(1), status: 'Open',
        stage: 'Draft', court: 'Family Court, Islamabad', lawyer: ayesha, client: { name: 'Ayesha Noor', email: '' }, judge: null,
        nextHearing: '', from: 'Added by lawyer', stageDates: { Draft: at(1) },
        docs: [],
        timeline: [ev(1, 'Ayesha Khan', 'lawyer', 'Added the case', 15)],
        orders: [],
      },
      {
        id: 'LS-2026-0008', title: 'Hamid Traders v. FBR', type: 'Tax',
        summary: 'Appeal against a sales tax default surcharge.',
        links: [{ id: 7, kind: 'Court', number: 'STA-2026-77', court: 'Appellate Tribunal, Islamabad', year: 2026, verifiedBy: 'System Admin', at: at(75) }],
        createdBy: ayesha, createdAt: at(78), status: 'Open',
        stage: 'Judgment', court: 'Appellate Tribunal, Islamabad', lawyer: ayesha, client: { name: 'Hamid Traders', email: '' }, judge: judgeRef,
        nextHearing: '', from: 'Added by lawyer', stageDates: { Draft: at(78), Submitted: at(77), Registered: at(75), Hearing: at(60), Judgment: at(4) },
        docs: [doc('D-8', 'Appeal memo.pdf', '900 KB', 78)],
        timeline: [ev(4, 'Justice Raza', 'judge', 'Judgment delivered: appeal partly allowed'), ev(75, 'System Admin', 'admin', 'Registered the case as STA-2026-77')],
        orders: [{ id: 'O-2', at: at(4), kind: 'Judgment', title: 'Judgment', text: 'The appeal is partly allowed. The default surcharge is set aside; the principal tax stands.', by: 'Justice Raza' }],
      },
    ],
    notifs: [
      { id: 'N-1', to: ['lawyer@lawsphere.pk', 'client1@example.com'], text: 'Hearing fixed: Riaz v. Malik Builders', link: 'cases/LS-2026-0019', icon: 'hearing', at: at(7), readBy: ['client1@example.com'] },
      { id: 'N-2', to: ['role:admin'], text: 'New case in the filing queue: State v. Kashif Mirza', link: 'filing', icon: 'filing', at: at(2), readBy: [] },
      { id: 'N-3', to: ['judge@lawsphere.pk'], text: 'Hearing tomorrow: State v. Waqas Anwar', link: 'assigned/LS-2026-0022', icon: 'hearing', at: at(0, 8), readBy: [] },
      { id: 'N-4', to: ['lawyer@lawsphere.pk'], text: 'Judgment delivered: Hamid Traders v. FBR', link: 'cases/LS-2026-0008', icon: 'judgment', at: at(4), readBy: ['lawyer@lawsphere.pk'] },
      { id: 'N-5', to: ['role:police'], text: 'Clarification requested on a witness statement', link: 'clarifications', icon: 'question', at: at(3), readBy: [] },
      { id: 'N-6', to: ['role:forensic'], text: 'DNA examination due in 3 days: FR-2026-007', link: 'requests/FR-2026-007', icon: 'lab', at: at(1), readBy: [] },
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
  const note = (to, text, link, icon) => ({ id: uid('N'), to: to.filter(Boolean), text, link, icon, at: now(), readBy: [] })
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
    change((d) => ({ ...d, requests: [r, ...d.requests], notifs: [note([assignedTo], `New examination request ${id}: ${exam}`, `requests/${id}`, 'lab'), ...(d.notifs || [])] }), 'Ordered forensic examination', id)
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
      notifs: [note([`role:${targetRole}`], `The court asked for a clarification: ${question.slice(0, 60)}`, 'clarifications', 'question'), ...(d.notifs || [])],
    }), 'Requested clarification', submissionId || requestId || caseId)
  }
  const answerClarification = (id, reply) =>
    change((d) => ({ ...d, clarifications: d.clarifications.map((c) => (c.id === id ? { ...c, status: 'Answered', reply, repliedAt: now(), repliedBy: actor.name } : c)) }), 'Answered clarification', id)

  const logView = (target) => setDb((d) => ({ ...d, audit: [entry('Viewed', target), ...d.audit].slice(0, 500) }))

  // ── Notifications (to an email, or to everyone in a role as 'role:admin') ──
  const mine = (n) => user && (n.to.includes(user.email) || n.to.includes(`role:${user.role}`))
  const myNotifs = () => (db.notifs || []).filter(mine).map((n) => ({ ...n, read: n.readBy.includes(user?.email) }))
  const markNotifRead = (id) => setDb((d) => ({ ...d, notifs: d.notifs.map((n) => (n.id === id && !n.readBy.includes(user.email) ? { ...n, readBy: [...n.readBy, user.email] } : n)) }))
  const markAllNotifsRead = () => setDb((d) => ({ ...d, notifs: d.notifs.map((n) => (mine(n) && !n.readBy.includes(user.email) ? { ...n, readBy: [...n.readBy, user.email] } : n)) }))

  // ── Case workflow ──
  const stageOf = (c) => STAGES.indexOf(c?.stage || 'Draft')
  const lawyerCases = () => db.cases.filter((c) => c.lawyer?.email === user?.email)
  const clientCases = () => db.cases.filter((c) => c.client?.email && c.client.email.toLowerCase() === user?.email?.toLowerCase())
  const judgeCases = () => db.cases.filter((c) => c.judge?.email === user?.email)
  const filingQueue = () => db.cases.filter((c) => c.stage === 'Submitted')
  const tl = (text) => ({ id: uid('T'), at: now(), who: actor.name, role: actor.role, text })
  // Applies fn to one case, adds a timeline line, and optionally sends notifications.
  const step = (caseId, fn, text, notes = []) =>
    change((d) => ({
      ...d,
      cases: d.cases.map((c) => (c.id === caseId ? { ...fn(c), timeline: [tl(text), ...(c.timeline || [])] } : c)),
      notifs: [...notes, ...(d.notifs || [])],
    }), text, caseId)
  const withStage = (c, stage) => ({ ...c, stage, stageDates: { ...(c.stageDates || {}), [stage]: now() } })
  const clientMail = (c) => c.client?.email || null

  // Lawyer opens a case (from a client request or on their own).
  function openCase({ title, type, court, summary, client, from }) {
    const year = new Date().getFullYear()
    const n = Math.max(0, ...db.cases.map((c) => Number(c.id.split('-').pop()) || 0)) + 1
    const id = `LS-${year}-${String(n).padStart(4, '0')}`
    const c = {
      id, title, type, summary: summary || '', links: [], officer: null, instructions: '', createdBy: actor, createdAt: now(), status: 'Open',
      stage: 'Draft', court: court || 'To be decided', lawyer: { name: actor.name, email: actor.email }, client: client || null, judge: null,
      nextHearing: '', from, stageDates: { Draft: now() }, docs: [], orders: [],
      timeline: [tl(from === 'Client request' ? `Opened the case after accepting ${client?.name || 'the client'}’s request` : 'Added the case')],
    }
    change((d) => ({
      ...d,
      cases: [c, ...d.cases],
      notifs: client?.email ? [note([client.email], `Your lawyer opened your case: ${title}`, 'cases', 'case'), ...(d.notifs || [])] : d.notifs,
    }), 'Opened case', id)
    return id
  }

  // A file with the same name as an existing one becomes its next version.
  function uploadDoc(caseId, { name, size, police, forensic }) {
    const c = caseById(caseId)
    const old = c.docs.find((x) => x.name === name)
    if (old) {
      step(caseId, (k) => ({ ...k, docs: k.docs.map((x) => (x.id === old.id ? { ...x, v: x.v + 1, size, at: now() } : x)) }), `Uploaded version ${old.v + 1} of ${name}`)
      return old.v + 1
    }
    const shared = [police && 'police', forensic && 'forensic'].filter(Boolean)
    const fromClient = actor.role === 'client'
    step(caseId, (k) => ({ ...k, docs: [{ id: uid('D'), name, size, at: now(), v: 1, police: !!police, forensic: !!forensic, by: actor.name, fromClient }, ...k.docs] }),
      fromClient ? `Client sent ${name} to the lawyer` : `Uploaded ${name}${shared.length ? `, shared with ${shared.join(' and ')}` : ''}`,
      [
        fromClient && note([c.lawyer?.email], `Your client sent a document: ${name}`, `cases/${caseId}?tab=documents`, 'doc'),
        police && c.officer && note([c.officer], `A document was shared with you: ${name}`, `cases/${caseId}`, 'doc'),
        forensic && note(['role:forensic'], `A document was shared with forensic: ${name}`, 'requests', 'doc'),
      ].filter(Boolean))
    return 1
  }
  const toggleShare = (caseId, docId, who) => {
    const docItem = caseById(caseId).docs.find((x) => x.id === docId)
    const on = !docItem[who]
    step(caseId, (k) => ({ ...k, docs: k.docs.map((x) => (x.id === docId ? { ...x, [who]: on } : x)) }), `${on ? 'Shared' : 'Stopped sharing'} ${docItem.name} with ${who}`)
  }

  const submitToCourt = (caseId) => {
    const c = caseById(caseId)
    step(caseId, (k) => withStage(k, 'Submitted'), `Submitted the case to court with ${c.docs.length} document${c.docs.length === 1 ? '' : 's'}`,
      [note(['role:admin'], `New case in the filing queue: ${c.title}`, 'filing', 'filing'), note([clientMail(c)], `Your case was submitted to court: ${c.title}`, 'cases', 'case')])
  }

  // Admin / court registry: gives the court number, allocates the judge and may fix the first hearing.
  function registerCase(caseId, { courtNo, court, judgeEmail, hearing }) {
    const c = caseById(caseId)
    const j = JUDGES.find((x) => x.email === judgeEmail) || JUDGES[0]
    const year = new Date().getFullYear()
    change((d) => ({
      ...d,
      cases: d.cases.map((k) => {
        if (k.id !== caseId) return k
        let next = withStage({ ...k, court: court || k.court, judge: j, links: [...k.links, { id: Date.now(), kind: 'Court', number: courtNo, court: court || k.court, year, verifiedBy: actor.name, at: now() }] }, 'Registered')
        const lines = [tl(`Registered the case as ${courtNo} and allocated it to ${j.name}`)]
        if (hearing) { next = withStage({ ...next, nextHearing: hearing }, 'Hearing'); lines.unshift(tl(`First hearing fixed for ${nice(hearing)}`)) }
        return { ...next, timeline: [...lines, ...(k.timeline || [])] }
      }),
      notifs: [
        note([c.lawyer?.email, clientMail(c)], `Case registered: ${c.title} is now ${courtNo}${hearing ? `, first hearing ${nice(hearing)}` : ''}`, `cases/${caseId}`, 'registered'),
        note([j.email], `New case allocated to you: ${c.title} (${courtNo})`, `assigned/${caseId}`, 'case'),
        ...(d.notifs || []),
      ],
    }), `Registered case as ${courtNo}`, caseId)
  }
  const returnToLawyer = (caseId, reason) => {
    const c = caseById(caseId)
    step(caseId, (k) => withStage(k, 'Draft'), `Returned to the lawyer: ${reason}`, [note([c.lawyer?.email], `Filing returned: ${c.title}. ${reason}`, `cases/${caseId}`, 'question')])
  }

  // Judge
  const fixHearing = (caseId, date) => {
    const c = caseById(caseId)
    step(caseId, (k) => (stageOf(k) < 3 ? withStage({ ...k, nextHearing: date }, 'Hearing') : { ...k, nextHearing: date }), `Next hearing fixed for ${nice(date)}`,
      [note([c.lawyer?.email, clientMail(c)], `Hearing fixed: ${c.title} on ${nice(date)}`, `cases/${caseId}`, 'hearing')])
  }
  function recordOrder(caseId, { kind, title, text }) {
    const c = caseById(caseId)
    const o = { id: uid('O'), at: now(), kind, title, text, by: actor.name }
    const judgment = kind === 'Judgment'
    step(caseId, (k) => {
      const base = { ...k, orders: [o, ...(k.orders || [])] }
      return judgment ? withStage({ ...base, nextHearing: '' }, 'Judgment') : base
    }, judgment ? `Judgment delivered: ${title}` : `Order recorded: ${title}`,
    [note([c.lawyer?.email, clientMail(c)], `${judgment ? 'Judgment delivered' : 'New order'}: ${c.title}`, `cases/${caseId}`, judgment ? 'judgment' : 'order')])
  }
  const closeCase = (caseId) => {
    const c = caseById(caseId)
    step(caseId, (k) => withStage({ ...k, nextHearing: '' }, 'Closed'), 'Closed the case', [note([c.lawyer?.email, clientMail(c)], `Case closed: ${c.title}`, `cases/${caseId}`, 'case')])
  }

  // The judge notes something on a case, such as a precedent found in research.
  const addNote = (caseId, text) => step(caseId, (k) => k, text)

  // Lawyer and client talk about one case. Messages stay out of the timeline.
  function sendMessage(caseId, text) {
    const c = caseById(caseId)
    const body = String(text || '').trim().slice(0, 1000)
    if (!c || !body) return
    const from = actor.role === 'client' ? 'client' : 'lawyer'
    const to = from === 'client' ? c.lawyer?.email : clientMail(c)
    const msg = { id: uid('M'), at: now(), from, who: actor.name, text: body }
    change((d) => ({
      ...d,
      cases: d.cases.map((k) => (k.id === caseId ? { ...k, messages: [...(k.messages || []), msg] } : k)),
      notifs: to ? [note([to], `New message from ${actor.name}: ${c.title}`, 'messages', 'message'), ...(d.notifs || [])] : d.notifs,
    }), 'Sent a message', caseId)
  }

  return (
    <Ctx.Provider
      value={{
        ...db, user, caseById, caseByCourtNo, ref, myCases, myRequests, subsFor, latest,
        createCase, addLink, removeLink, assign,
        saveSubmission, setSubmissionStatus,
        createRequest, receiveEvidence, transferEvidence, setRequestStatus, addFinding,
        askClarification, answerClarification, logView,
        myNotifs, markNotifRead, markAllNotifsRead,
        stageOf, lawyerCases, clientCases, judgeCases, filingQueue,
        openCase, uploadDoc, toggleShare, submitToCourt, registerCase, returnToLawyer, fixHearing, recordOrder, closeCase,
        addNote, sendMessage,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export const useCaseFile = () => useContext(Ctx)
