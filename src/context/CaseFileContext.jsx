import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { addDays } from '../utils/dates'
import { keepFile } from '../utils/fileStore'

// One shared case file for every portal: lawyer, client, admin, judge, police and forensic.
// Every record hangs off an internal LawSphere Case ID (e.g. LS-2026-0014).
// FIR and court numbers are separate references linked to that ID.
//
// Case workflow: Draft → Submitted → Registered → Hearing → Judgment → Closed
// Lawyer builds the case and submits it, the admin registers it, the judge holds
// hearings and decides it. The client follows the progress but never sees documents.

const Ctx = createContext(null)
const KEY = 'ls_casefile_v5'

export const STAGES = ['Draft', 'Submitted', 'Registered', 'Hearing', 'Judgment', 'Closed']
export const STAGE_HINT = {
  Draft: 'The lawyer is preparing the case',
  Submitted: 'Waiting for the court registry',
  Registered: 'Court number and judge allocated',
  Hearing: 'Hearings are going on',
  Judgment: 'The judge has decided the case',
  Closed: 'The case is finished',
}
// Case types and courts offered in dropdowns (new case, filing queue).
export const CASE_TYPES = ['Civil', 'Criminal', 'Family', 'Tax', 'Property', 'Rent', 'Banking', 'Labour', 'Corporate', 'Constitutional (writ)']
export const COURTS = [
  { group: 'District courts', list: ['Civil Court, Islamabad', 'Civil Court, Lahore', 'Civil Court, Rawalpindi', 'Civil Court, Karachi', 'Sessions Court, Islamabad', 'Sessions Court, Lahore', 'Sessions Court, Rawalpindi', 'Sessions Court, Karachi', 'Magistrate Court, Islamabad', 'Magistrate Court, Rawalpindi'] },
  { group: 'Family and special courts', list: ['Family Court, Islamabad', 'Family Court, Lahore', 'Family Court, Rawalpindi', 'Banking Court, Lahore', 'Banking Court, Karachi', 'Labour Court, Lahore', 'Rent Tribunal, Islamabad', 'Appellate Tribunal, Islamabad'] },
  { group: 'High courts', list: ['Islamabad High Court', 'Lahore High Court', 'Lahore High Court, Rawalpindi Bench', 'Sindh High Court', 'Peshawar High Court', 'Balochistan High Court'] },
  { group: 'Supreme Court', list: ['Supreme Court of Pakistan'] },
]
// The court a case of this type usually starts in, to pre-select in the dropdown.
export const COURT_FOR_TYPE = { Civil: 'Civil Court, Islamabad', Criminal: 'Sessions Court, Islamabad', Family: 'Family Court, Islamabad', Tax: 'Appellate Tribunal, Islamabad', Property: 'Civil Court, Islamabad', Rent: 'Rent Tribunal, Islamabad', Banking: 'Banking Court, Lahore', Labour: 'Labour Court, Lahore', Corporate: 'Islamabad High Court', 'Constitutional (writ)': 'Islamabad High Court' }
export const JUDGES = [{ email: 'judge@lawsphere.pk', name: 'Justice Raza' }]

export const SUB_STATUSES = ['Draft', 'Submitted', 'Under Review', 'Clarification Requested', 'Resubmitted', 'Accepted']
export const REQ_STATUSES = ['Awaiting police', 'Assigned', 'Evidence received', 'In examination', 'Report submitted', 'Clarification requested', 'Completed', 'Cancelled']
export const EXAM_TYPES = ['DNA profiling', 'Fingerprints', 'Post-mortem', 'Document examination', 'Digital forensics', 'Blood grouping', 'Ballistics']

export const OFFICERS = [
  { email: 'police@lawsphere.pk', name: 'Insp. Bilal', station: 'PS City, Rawalpindi' },
  { email: 'si.ahmed@lawsphere.pk', name: 'SI Ahmed', station: 'PS Saddar, Rawalpindi' },
]
// Forensic examination asked of the court by a lawyer or the police (path 2).
// The judge only approves, rejects or asks for changes; the person asking writes every detail.
export const ASK_STATUSES = ['Awaiting approval', 'Changes asked', 'Approved', 'Rejected']

// Applications counsel can file; the judge allows or rejects them.
export const APP_KINDS = ['Bail', 'Adjournment', 'Early hearing date', 'Other']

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
        hearingLog: [{ id: 'H-1', date: addDays(-18), at: at(18, 12), by: 'Justice Raza', text: 'First hearing. The prosecution asked for time to file the investigation report. The accused stays in custody.', nextDate: addDays(3) }],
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
        vakalat: { status: 'Confirmed', at: at(21, 15), answeredAt: at(20, 10) },
        hearingLog: [{ id: 'H-2', date: addDays(-7), at: at(7, 12), by: 'Justice Raza', text: 'Both sides were present. The builder admitted receiving the payment. The court moved the case to the evidence stage.', nextDate: addDays(9) }],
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
        vakalat: { status: 'Sent', at: at(0, 9) },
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
        requestedBy: judge, authority: 'Court order in CR-2026-022', source: 'court', date: at(18),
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
        requestedBy: ahmed, authority: 'Police referral (investigation)', source: 'police', date: at(60),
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
    investigations: [
      {
        id: 'INV-2026-001', caseId: 'LS-2026-0022', officer: 'police@lawsphere.pk', by: judge, at: at(2, 12), due: addDays(5), status: 'Ordered',
        instruction: 'Trace and record the statement of the rickshaw driver who, according to the eyewitness, drove the accused away from Street 4.',
        reports: [], history: [{ at: at(2, 12), who: 'Justice Raza', text: 'Ordered the investigation' }],
      },
    ],
    applications: [
      {
        id: 'APP-2026-001', caseId: 'LS-2026-0014', from: { ...ayesha, role: 'lawyer' }, at: at(1, 11), kind: 'Bail', status: 'Pending',
        text: 'The accused has been in custody for 30 days. The recovered phone was not found on him, and he has no previous record. Bail is requested against surety.',
      },
    ],
    extensions: [
      {
        id: 'EXT-2026-001', caseId: 'LS-2026-0022', kind: 'forensic', targetId: 'FR-2026-007', from: sana, at: at(0, 9), status: 'Pending',
        currentDue: addDays(3), newDue: addDays(10), reason: 'The second exhibit (clothes of the deceased) has not reached the lab yet. DNA comparison needs both items.',
      },
    ],
    forensicAsks: [
      {
        id: 'FA-2026-001', caseId: 'LS-2026-0014', from: { ...ayesha, role: 'lawyer' }, at: at(1, 16), status: 'Awaiting approval',
        exam: 'Document examination', lab: 'Punjab Forensic Science Agency',
        reason: 'The defence disputes the signature of the accused on the recovery memo. A handwriting comparison will settle whether he signed it.',
        items: [
          { code: 'EX-D-3', item: 'Recovery memo dated 21 Nov 2026 (original held by the court)', docId: null },
          { code: 'EX-D-4', item: 'Specimen signatures of the accused, taken in court', docId: null },
        ],
        history: [{ at: at(1, 16), who: 'Ayesha Khan', text: 'Asked the court for a forensic examination' }],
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
  const notify = note // for functions where a field is also called note
  const entry = (action, target) => ({ id: Date.now() + Math.random(), at: now(), actor: actor.name, action, target })
  const change = (fn, action, target) => setDb((d) => ({ ...fn(d), audit: [entry(action, target), ...d.audit] }))

  // Adds one line to a case's timeline inside a change().
  const addLine = (cases, caseId, text) => cases.map((k) => (k.id === caseId ? { ...k, timeline: [{ id: uid('T'), at: now(), who: actor.name, role: actor.role, text }, ...(k.timeline || [])] } : k))

  // ── Lookups ──
  const caseById = (id) => db.cases.find((c) => c.id === id)
  const caseByCourtNo = (no) => db.cases.find((c) => c.links.some((l) => l.kind === 'Court' && l.number === no))
  const ref = (c, kind) => c?.links.filter((l) => l.kind === kind).map((l) => l.number).join(', ') || '—'
  const myCases = () => db.cases.filter((c) => c.officer === user?.email)
  const myRequests = () => db.requests.filter((r) => r.assignedTo === user?.email)
  const asksFor = (caseId) => (db.forensicAsks || []).filter((a) => a.caseId === caseId)
  const asksAwaitingJudge = () => (db.forensicAsks || []).filter((a) => a.status === 'Awaiting approval' && caseById(a.caseId)?.judge?.email === user?.email)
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
      // A forensic report goes to the judge, and to whoever asked for the examination.
      // A lawyer who asked the court gets it at once; a police referral reaches counsel only if the judge shares it.
      const r = requestId && db.requests.find((x) => x.id === requestId)
      const c = caseById(caseId)
      if (r && r.source === 'court' && r.requestedBy?.role === 'lawyer') s.sharedWithCounsel = true
      const reportNotes = submit && r && c ? [
        notify([c.judge?.email], `Forensic report received: ${r.exam} (${c.title})`, `assigned/${caseId}`, 'lab'),
        notify([r.source === 'police' ? c.officer : r.requestedBy?.email !== c.judge?.email && r.requestedBy?.email], `Forensic report ready: ${r.exam} (${c.title})`, r.requestedBy?.role === 'lawyer' ? `cases/${caseId}?tab=forensic` : `cases/${caseId}`, 'lab'),
      ] : []
      change((d) => ({
        ...d,
        cases: submit ? addLine(d.cases, caseId, actor.role === 'forensic' ? `Forensic lab submitted the report${r ? ` for ${r.id} (${r.exam})` : ''}${refNo ? `, ref ${refNo}` : ''}` : `Police submitted a ${String(kind).toLowerCase()} to the court${refNo ? ` (${refNo})` : ''}`) : d.cases,
        submissions: [s, ...d.submissions],
        requests: requestId && submit ? d.requests.map((x) => (x.id === requestId ? { ...x, status: 'Report submitted' } : x)) : d.requests,
        notifs: [...reportNotes, ...(d.notifs || [])],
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
      cases: submit ? addLine(d.cases, caseId || d.submissions.find((x) => x.id === id)?.caseId, `${actor.role === 'forensic' ? 'Forensic lab' : 'Police'} sent a new version of “${title}” to the court`) : d.cases,
      requests: requestId && submit ? d.requests.map((r) => (r.id === requestId ? { ...r, status: 'Report submitted' } : r)) : d.requests,
    }), submit ? 'Submitted new version' : 'Updated draft', id)
    return id
  }
  // The submitted date (updatedAt) never changes here; the review time is kept on its own.
  const setSubmissionStatus = (id, status) =>
    change((d) => {
      const sub = d.submissions.find((x) => x.id === id)
      const accepted = status === 'Accepted'
      return {
        ...d,
        submissions: d.submissions.map((s) => (s.id === id ? { ...s, status, statusAt: now() } : s)),
        requests: accepted && sub?.requestId ? d.requests.map((r) => (r.id === sub.requestId ? { ...r, status: 'Completed' } : r)) : d.requests,
        cases: accepted && sub ? addLine(d.cases, sub.caseId, `The court recorded “${sub.title}” as received`) : d.cases,
      }
    }, `Marked ${status}`, id)

  // ── Forensic requests ──
  function createRequest({ caseId, exam, authority, evidence, assignedTo, source = 'court', reason = '', status = 'Assigned', askId = null, due = addDays(14) }) {
    const year = new Date().getFullYear()
    const n = Math.max(0, ...db.requests.map((r) => Number(r.id.split('-').pop()) || 0)) + 1
    const id = `FR-${year}-${String(n).padStart(3, '0')}`
    const r = {
      id, caseId, exam, authority, source, reason, askId, requestedBy: actor, date: now(), assignedTo, status, due,
      evidence: evidence.map((e) => ({ ...e, seal: '', condition: '', received: false })), custody: [], findings: [],
    }
    change((d) => ({ ...d, requests: [r, ...d.requests], notifs: [note([assignedTo], `New examination request ${id}: ${exam}`, `requests/${id}`, 'lab'), ...(d.notifs || [])] }), 'Ordered forensic examination', id)
    return id
  }
  // Builds a forensic request without saving it, so one change can save it together with the case.
  function buildRequest(d, { caseId, exam, authority, evidence, source, reason, status, askId, due }) {
    const year = new Date().getFullYear()
    const n = Math.max(0, ...d.requests.map((r) => Number(r.id.split('-').pop()) || 0)) + 1
    return {
      id: `FR-${year}-${String(n).padStart(3, '0')}`, caseId, exam, authority, source, reason: reason || '', askId: askId || null,
      requestedBy: actor, date: now(), assignedTo: LAB_STAFF[0].email, status: status || 'Assigned', due: due || addDays(14),
      evidence: evidence.map((e) => ({ code: e.code, item: e.item, seal: e.seal || '', condition: '', received: false })), custody: [], findings: [],
    }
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
      submissions: submissionId ? d.submissions.map((s) => (s.id === submissionId ? { ...s, status: 'Clarification Requested', statusAt: now() } : s)) : d.submissions,
      cases: addLine(d.cases, caseId, `The court asked the ${targetRole === 'forensic' ? 'forensic lab' : targetRole} for a clarification`),
      requests: requestId && !submissionId ? d.requests.map((r) => (r.id === requestId ? { ...r, status: 'Clarification requested' } : r)) : d.requests,
      notifs: [note([`role:${targetRole}`], `The court asked for a clarification: ${question.slice(0, 60)}`, 'clarifications', 'question'), ...(d.notifs || [])],
    }), 'Requested clarification', submissionId || requestId || caseId)
  }
  const answerClarification = (id, reply) =>
    change((d) => {
      const q = d.clarifications.find((c) => c.id === id)
      const judgeMail = q && d.cases.find((k) => k.id === q.caseId)?.judge?.email
      return {
        ...d,
        clarifications: d.clarifications.map((c) => (c.id === id ? { ...c, status: 'Answered', reply, repliedAt: now(), repliedBy: actor.name } : c)),
        cases: q ? addLine(d.cases, q.caseId, `${actor.name} answered the court’s clarification`) : d.cases,
        notifs: judgeMail ? [note([judgeMail], `Clarification answered by ${actor.name}`, `assigned/${q.caseId}`, 'question'), ...(d.notifs || [])] : d.notifs,
      }
    }, 'Answered clarification', id)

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
  function uploadDoc(caseId, { name, size, police, forensic, file }) {
    const c = caseById(caseId)
    const old = c.docs.find((x) => x.name === name)
    if (old) {
      keepFile(`${caseId}/${old.id}/${old.v + 1}`, file)
      step(caseId, (k) => ({ ...k, docs: k.docs.map((x) => (x.id === old.id ? { ...x, v: x.v + 1, size, at: now() } : x)) }), `Uploaded version ${old.v + 1} of ${name}`)
      return old.v + 1
    }
    const shared = [police && 'police', forensic && 'forensic'].filter(Boolean)
    const fromClient = actor.role === 'client'
    const docId = uid('D')
    keepFile(`${caseId}/${docId}/1`, file)
    step(caseId, (k) => ({ ...k, docs: [{ id: docId, name, size, at: now(), v: 1, police: !!police, forensic: !!forensic, by: actor.name, fromClient }, ...k.docs] }),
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

  // While the case is a draft, the lawyer can change its type and court.
  const updateCaseInfo = (caseId, { type, court }) =>
    step(caseId, (k) => ({ ...k, type: type || k.type, court: court || k.court }), `Set the case as ${type}, ${court}`)

  const submitToCourt = (caseId) => {
    const c = caseById(caseId)
    // No filing without the client's confirmed power of attorney.
    if (!c || (c.client?.email && c.vakalat?.status !== 'Confirmed')) return false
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
    step(caseId, (k) => ({ ...k, stage: 'Draft', stageDates: { Draft: k.stageDates?.Draft || now() } }), `Returned to the lawyer: ${reason}`, [note([c.lawyer?.email], `Filing returned: ${c.title}. ${reason}`, `cases/${caseId}`, 'question')])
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
    const done = ['Completed', 'Cancelled']
    const openReq = db.requests.filter((r) => r.caseId === caseId && !done.includes(r.status))
    const openInv = (db.investigations || []).filter((x) => x.caseId === caseId && !done.includes(x.status))
    change((d) => ({
      ...d,
      cases: d.cases.map((k) => (k.id === caseId ? { ...withStage({ ...k, nextHearing: '' }, 'Closed'), timeline: [tl('Closed the case'), ...(openReq.length || openInv.length ? [tl(`Cancelled open work: ${[...openReq, ...openInv].map((x) => x.id).join(', ')}`)] : []), ...(k.timeline || [])] } : k)),
      requests: d.requests.map((r) => (openReq.some((x) => x.id === r.id) ? { ...r, status: 'Cancelled' } : r)),
      investigations: (d.investigations || []).map((x) => (openInv.some((y) => y.id === x.id) ? { ...x, status: 'Cancelled', history: [...x.history, { at: now(), who: actor.name, text: 'Cancelled: the case was closed' }] } : x)),
      // Requests still waiting for the judge end with the case.
      forensicAsks: (d.forensicAsks || []).map((x) => (x.caseId === caseId && ['Awaiting approval', 'Changes asked'].includes(x.status) ? { ...x, status: 'Rejected', note: 'The case was closed.', decidedAt: now(), history: [...x.history, { at: now(), who: actor.name, text: 'Closed with the case' }] } : x)),
      applications: (d.applications || []).map((x) => (x.caseId === caseId && x.status === 'Pending' ? { ...x, status: 'Rejected', note: 'The case was closed.', decidedAt: now() } : x)),
      extensions: (d.extensions || []).map((x) => (x.caseId === caseId && x.status === 'Pending' ? { ...x, status: 'Rejected', note: 'The case was closed.', decidedAt: now() } : x)),
      notifs: [
        note([c.lawyer?.email, clientMail(c)], `Case closed: ${c.title}`, `cases/${caseId}`, 'case'),
        ...openReq.map((r) => note([r.assignedTo], `Examination ${r.id} cancelled: the case ${c.title} is closed`, `requests/${r.id}`, 'lab')),
        ...openInv.map((x) => note([x.officer], `Investigation ${x.id} cancelled: the case ${c.title} is closed`, `cases/${caseId}`, 'case')),
        ...(d.notifs || []),
      ],
    }), 'Closed the case', caseId)
  }

  // ── Forensic referrals ──
  const cleanItems = (items) => (items || []).map((e) => ({ code: String(e.code || '').trim(), item: String(e.item || '').trim(), seal: String(e.seal || '').trim(), docId: e.docId || null })).filter((e) => e.code && e.item)
  const tlLine = (text, who = actor) => ({ id: uid('T'), at: now(), who: who.name, role: who.role, text })

  // Path 1: the police send seized evidence straight to the lab during investigation.
  // No approval is needed; the judge of the case is told automatically and can only read it.
  function sendToForensic(caseId, { exam, reason, items }) {
    const c = caseById(caseId)
    const ev = cleanItems(items)
    if (!c || !ev.length) return null
    let id = null
    change((d) => {
      const r = buildRequest(d, { caseId, exam, reason, evidence: ev, source: 'police', authority: 'Police referral (investigation)' })
      id = r.id
      const codes = ev.map((e) => e.code).join(', ')
      return {
        ...d,
        requests: [r, ...d.requests],
        cases: d.cases.map((k) => (k.id === caseId ? { ...k, timeline: [tlLine(`Police sent ${codes} to forensic for ${exam.toLowerCase()} (${r.id})`), ...(k.timeline || [])] } : k)),
        notifs: [
          note([r.assignedTo], `New examination request ${r.id}: ${exam}`, `requests/${r.id}`, 'lab'),
          note([c.judge?.email], `Forensic referral notice: police sent ${codes} to forensic (${c.title})`, `assigned/${caseId}`, 'lab'),
          ...(d.notifs || []),
        ],
      }
    }, 'Sent evidence to forensic', caseId)
    return id
  }

  // Path 2: a lawyer or the police ask the court to order an examination. Everything is written by them.
  function askForensic(caseId, { exam, reason, items, lab }) {
    const c = caseById(caseId)
    const ev = cleanItems(items)
    if (!c || !ev.length || !c.judge) return null
    const year = new Date().getFullYear()
    const all = db.forensicAsks || []
    const n = Math.max(0, ...all.map((a) => Number(a.id.split('-').pop()) || 0)) + 1
    const id = `FA-${year}-${String(n).padStart(3, '0')}`
    const a = { id, caseId, from: actor, at: now(), status: 'Awaiting approval', exam, lab: lab || LAB_STAFF[0].lab, reason: String(reason || '').trim(), items: ev, history: [{ at: now(), who: actor.name, text: 'Asked the court for a forensic examination' }] }
    change((d) => ({
      ...d,
      forensicAsks: [a, ...(d.forensicAsks || [])],
      cases: d.cases.map((k) => (k.id === caseId ? { ...k, timeline: [tlLine(`Asked the court for ${exam.toLowerCase()} (${id})`), ...(k.timeline || [])] } : k)),
      notifs: [note([c.judge.email], `Forensic request awaiting your approval: ${c.title}`, `assigned/${caseId}`, 'lab'), ...(d.notifs || [])],
    }), 'Asked the court for a forensic examination', id)
    return id
  }

  // The person who asked fixes what the judge asked for and sends it again.
  function resubmitForensic(askId, { exam, reason, items, lab }) {
    const a = (db.forensicAsks || []).find((x) => x.id === askId)
    const c = a && caseById(a.caseId)
    const ev = cleanItems(items)
    if (!a || !c || !ev.length) return
    change((d) => ({
      ...d,
      forensicAsks: d.forensicAsks.map((x) => (x.id === askId ? { ...x, exam, reason: String(reason || '').trim(), items: ev, lab: lab || x.lab, status: 'Awaiting approval', note: '', history: [...x.history, { at: now(), who: actor.name, text: 'Sent the request again with the changes' }] } : x)),
      notifs: [note([c.judge?.email], `Forensic request sent again: ${c.title}`, `assigned/${a.caseId}`, 'lab'), ...(d.notifs || [])],
    }), 'Sent the forensic request again', askId)
  }

  // The judge decides. Approval creates the court order and the lab request in one step.
  function decideForensic(askId, decision, { note: text = '', carriedBy = 'forensic', due = '' } = {}) {
    const a = (db.forensicAsks || []).find((x) => x.id === askId)
    const c = a && caseById(a.caseId)
    if (!a || !c) return
    const courtNo = c.links?.find((l) => l.kind === 'Court')?.number || c.id
    const codes = a.items.map((e) => e.code).join(', ')
    if (decision !== 'Approved') {
      const msg = decision === 'Rejected' ? `Forensic request rejected: ${c.title}` : `Changes asked on your forensic request: ${c.title}`
      change((d) => ({
        ...d,
        forensicAsks: d.forensicAsks.map((x) => (x.id === askId ? { ...x, status: decision, note: text, decidedAt: now(), history: [...x.history, { at: now(), who: actor.name, text: decision === 'Rejected' ? `Rejected: ${text}` : `Asked for changes: ${text}` }] } : x)),
        cases: d.cases.map((k) => (k.id === a.caseId ? { ...k, timeline: [tlLine(decision === 'Rejected' ? `Rejected the forensic request ${askId}` : `Asked for changes to the forensic request ${askId}`), ...(k.timeline || [])] } : k)),
        notifs: [note([a.from.email], msg, a.from.role === 'police' ? `cases/${a.caseId}` : `cases/${a.caseId}?tab=forensic`, 'lab'), ...(d.notifs || [])],
      }), decision === 'Rejected' ? 'Rejected forensic request' : 'Asked for changes', askId)
      return
    }
    const day = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    const who = carriedBy === 'police' ? 'the investigating officer, who will deliver the items to the laboratory' : LAB_STAFF[0].lab
    const order = {
      id: uid('O'), at: now(), kind: 'Order', by: actor.name, title: 'Order for forensic examination',
      text: `On the request of ${a.from.name} (${a.id}), ${a.exam.toLowerCase()} of ${codes} is allowed. It is to be carried out through ${who}${due ? `, with the report due by ${nice(due)}` : ''}.${text ? ` ${text}` : ''}`,
    }
    change((d) => {
      const r = buildRequest(d, {
        caseId: a.caseId, exam: a.exam, reason: a.reason, evidence: a.items, source: 'court', askId,
        authority: `Court order in ${courtNo}, ${day}`, status: carriedBy === 'police' ? 'Awaiting police' : 'Assigned', due: due || addDays(14),
      })
      r.requestedBy = { ...a.from }
      r.carriedBy = carriedBy
      return {
        ...d,
        requests: [r, ...d.requests],
        forensicAsks: d.forensicAsks.map((x) => (x.id === askId ? { ...x, status: 'Approved', note: text, decidedAt: now(), requestId: r.id, carriedBy, history: [...x.history, { at: now(), who: actor.name, text: `Approved. ${r.id} sent to ${carriedBy === 'police' ? 'police' : 'the forensic lab'}` }] } : x)),
        cases: d.cases.map((k) => (k.id === a.caseId ? { ...k, orders: [order, ...(k.orders || [])], timeline: [tlLine('Order recorded: Order for forensic examination'), ...(k.timeline || [])] } : k)),
        notifs: [
          note([a.from.email], `Forensic request approved: ${c.title}`, a.from.role === 'police' ? `cases/${a.caseId}` : `cases/${a.caseId}?tab=forensic`, 'lab'),
          carriedBy === 'police'
            ? note([c.officer], `Court order: collect ${codes} and send them to the forensic lab (${c.title})`, `cases/${a.caseId}`, 'lab')
            : note([r.assignedTo], `New examination request ${r.id}: ${a.exam}`, `requests/${r.id}`, 'lab'),
          note([c.lawyer?.email !== a.from.email && c.lawyer?.email, clientMail(c)], `New order: ${c.title}`, `cases/${a.caseId}`, 'order'),
          ...(d.notifs || []),
        ],
      }
    }, 'Approved forensic request', askId)
  }

  // Police deliver court-ordered evidence to the lab.
  function dispatchToLab(requestId) {
    const r = db.requests.find((x) => x.id === requestId)
    if (!r) return
    change((d) => ({
      ...d,
      cases: addLine(d.cases, r.caseId, `Police sent ${r.evidence.map((e) => e.code).join(', ')} to the forensic lab under court order (${r.id})`),
      requests: d.requests.map((x) => (x.id === requestId ? { ...x, status: 'Assigned', custody: [...x.custody, ...x.evidence.map((e, i) => ({ id: Date.now() + i, at: now(), code: e.code, from: 'Police', to: LAB_STAFF[0].lab, by: actor.name, note: 'Sent under court order.' }))] } : x)),
      notifs: [note([r.assignedTo], `Evidence on its way for ${r.id}: ${r.exam}`, `requests/${r.id}`, 'lab'), ...(d.notifs || [])],
    }), 'Sent evidence to the forensic lab', requestId)
  }

  // The judge asks a party to file a forensic request, instead of writing one himself.
  function inviteForensicRequest(caseId, role, text) {
    const c = caseById(caseId)
    if (!c) return
    const to = role === 'police' ? c.officer : c.lawyer?.email
    step(caseId, (k) => k, `Asked the ${role === 'police' ? 'police' : 'counsel'} to file a forensic request`,
      [note([to], `The court asks you to file a forensic request: ${c.title}${text ? `. ${text}` : ''}`, role === 'police' ? `cases/${caseId}` : `cases/${caseId}?tab=forensic`, 'lab')])
  }

  // Police send a submitted statement or report to the lab working on one of the case's examinations.
  function shareWithLab(submissionId, requestId) {
    const sub = db.submissions.find((x) => x.id === submissionId)
    const r = db.requests.find((x) => x.id === requestId)
    if (!sub || !r || sub.caseId !== r.caseId || (sub.labShares || []).some((x) => x.requestId === requestId)) return
    change((d) => ({
      ...d,
      submissions: d.submissions.map((x) => (x.id === submissionId ? { ...x, labShares: [...(x.labShares || []), { requestId, at: now() }] } : x)),
      notifs: [note([r.assignedTo], `Police sent a ${sub.kind.toLowerCase()} for ${r.id}: ${sub.title}`, `requests/${r.id}`, 'doc'), ...(d.notifs || [])],
    }), `Sent ${sub.kind.toLowerCase()} to forensic`, submissionId)
  }
  const sentToLab = (requestId) => db.submissions.filter((x) => (x.labShares || []).some((l) => l.requestId === requestId))

  // The judge shares a forensic report with counsel. Police referrals stay with the court until then.
  const shareReportWithCounsel = (submissionId) =>
    change((d) => {
      const s = d.submissions.find((x) => x.id === submissionId)
      const c = s && d.cases.find((k) => k.id === s.caseId)
      return {
        ...d,
        submissions: d.submissions.map((x) => (x.id === submissionId ? { ...x, sharedWithCounsel: true } : x)),
        notifs: c ? [note([c.lawyer?.email], `The court shared a forensic report with you: ${c.title}`, `cases/${c.id}?tab=forensic`, 'lab'), ...(d.notifs || [])] : d.notifs,
      }
    }, 'Shared forensic report with counsel', submissionId)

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

  // ── Police investigation ordered by the judge ──
  const nextId = (list, prefix) => {
    const year = new Date().getFullYear()
    const n = Math.max(0, ...(list || []).map((x) => Number(String(x.id).split('-').pop()) || 0)) + 1
    return `${prefix}-${year}-${String(n).padStart(3, '0')}`
  }
  const investigationsFor = (caseId) => (db.investigations || []).filter((x) => x.caseId === caseId)
  const myInvestigations = () => (db.investigations || []).filter((x) => x.officer === user?.email)

  function orderInvestigation(caseId, { instruction, due }) {
    const c = caseById(caseId)
    const text = String(instruction || '').trim()
    if (!c || !c.officer || !text) return null
    const id = nextId(db.investigations, 'INV')
    const officer = OFFICERS.find((o) => o.email === c.officer)?.name || 'the investigating officer'
    const order = { id: uid('O'), at: now(), kind: 'Order', by: actor.name, title: 'Order for police investigation', text: `${officer} is directed to: ${text}${/[.!?]$/.test(text) ? '' : '.'} The report is due by ${nice(due)}.` }
    const inv = { id, caseId, officer: c.officer, by: actor, at: now(), due, status: 'Ordered', instruction: text, reports: [], history: [{ at: now(), who: actor.name, text: 'Ordered the investigation' }] }
    change((d) => ({
      ...d,
      investigations: [inv, ...(d.investigations || [])],
      cases: d.cases.map((k) => (k.id === caseId ? { ...k, orders: [order, ...(k.orders || [])], timeline: [tlLine('The court ordered a police investigation'), ...(k.timeline || [])] } : k)),
      notifs: [
        note([c.officer], `Court order: investigation needed in ${c.title}, due ${nice(due)}`, `cases/${caseId}`, 'order'),
        note([c.lawyer?.email, clientMail(c)], `New order: ${c.title}`, `cases/${caseId}`, 'order'),
        ...(d.notifs || []),
      ],
    }), 'Ordered police investigation', id)
    return id
  }

  function submitInvestigationReport(invId, { text, fileName }) {
    const inv = (db.investigations || []).find((x) => x.id === invId)
    const c = inv && caseById(inv.caseId)
    const body = String(text || '').trim()
    if (!inv || !c || !body) return
    change((d) => ({
      ...d,
      investigations: d.investigations.map((x) => (x.id === invId ? { ...x, status: 'Report submitted', reports: [...x.reports, { at: now(), by: actor.name, text: body, fileName: fileName || '' }], history: [...x.history, { at: now(), who: actor.name, text: 'Submitted the report' }] } : x)),
      cases: d.cases.map((k) => (k.id === inv.caseId ? { ...k, timeline: [tlLine('Police submitted the investigation report to the court'), ...(k.timeline || [])] } : k)),
      notifs: [note([c.judge?.email], `Investigation report received: ${c.title}`, `assigned/${inv.caseId}`, 'case'), ...(d.notifs || [])],
    }), 'Submitted investigation report', invId)
  }

  // The judge accepts the report, or asks the police for more.
  function reviewInvestigation(invId, decision, text = '') {
    const inv = (db.investigations || []).find((x) => x.id === invId)
    const c = inv && caseById(inv.caseId)
    if (!inv || !c) return
    const done = decision === 'Completed'
    change((d) => ({
      ...d,
      investigations: d.investigations.map((x) => (x.id === invId ? { ...x, status: done ? 'Completed' : 'More asked', note: text, history: [...x.history, { at: now(), who: actor.name, text: done ? 'Accepted the report' : `Asked for more: ${text}` }] } : x)),
      cases: d.cases.map((k) => (k.id === inv.caseId ? { ...k, timeline: [tlLine(done ? 'The court accepted the investigation report' : 'The court asked the police for more investigation'), ...(k.timeline || [])] } : k)),
      notifs: [note([inv.officer], done ? `The court accepted your investigation report: ${c.title}` : `The court asks for more investigation: ${c.title}. ${text}`, `cases/${inv.caseId}`, done ? 'registered' : 'question'), ...(d.notifs || [])],
    }), done ? 'Accepted investigation report' : 'Asked for more investigation', invId)
  }

  // ── Applications filed by counsel (bail, adjournment …) ──
  const applicationsFor = (caseId) => (db.applications || []).filter((x) => x.caseId === caseId)

  function fileApplication(caseId, { kind, text }) {
    const c = caseById(caseId)
    const body = String(text || '').trim()
    if (!c || !c.judge || !body) return null
    const id = nextId(db.applications, 'APP')
    const a = { id, caseId, from: actor, at: now(), kind, text: body, status: 'Pending' }
    change((d) => ({
      ...d,
      applications: [a, ...(d.applications || [])],
      cases: d.cases.map((k) => (k.id === caseId ? { ...k, timeline: [tlLine(`Counsel filed an application for ${kind.toLowerCase()}`), ...(k.timeline || [])] } : k)),
      notifs: [note([c.judge.email], `New application for ${kind.toLowerCase()}: ${c.title}`, `assigned/${caseId}`, 'request'), ...(d.notifs || [])],
    }), `Filed application for ${kind.toLowerCase()}`, id)
    return id
  }

  // The judge decides. The decision is recorded as a locked order. An allowed adjournment moves the hearing.
  function decideApplication(appId, decision, { note: text = '', newDate = '' } = {}) {
    const a = (db.applications || []).find((x) => x.id === appId)
    const c = a && caseById(a.caseId)
    if (!a || !c) return
    const allowed = decision === 'Allowed'
    const moveDate = allowed && newDate
    const order = {
      id: uid('O'), at: now(), kind: 'Order', by: actor.name, title: `Order on the ${a.kind.toLowerCase()} application`,
      text: `The application for ${a.kind.toLowerCase()} filed by ${a.from.name} (${a.id}) is ${allowed ? 'allowed' : 'rejected'}.${moveDate ? ` The next hearing is fixed for ${nice(newDate)}.` : ''}${text ? ` ${text}` : ''}`,
    }
    change((d) => ({
      ...d,
      applications: d.applications.map((x) => (x.id === appId ? { ...x, status: decision, note: text, decidedAt: now(), newDate: moveDate || '' } : x)),
      cases: d.cases.map((k) => (k.id === a.caseId ? {
        ...k, ...(moveDate ? { nextHearing: newDate } : {}), orders: [order, ...(k.orders || [])],
        ...(allowed && a.kind === 'Bail' ? { custody: 'On bail', summary: String(k.summary || '').replace(/[^.]*\bin (judicial )?custody\b[^.]*\./i, ' The accused has been granted bail.').replace(/\s+/g, ' ').trim() } : {}),
        timeline: [tlLine(`The court ${allowed ? 'allowed' : 'rejected'} the application for ${a.kind.toLowerCase()}`), ...(k.timeline || [])],
      } : k)),
      notifs: [note([a.from.email, clientMail(c)], `Application for ${a.kind.toLowerCase()} ${allowed ? 'allowed' : 'rejected'}: ${c.title}`, `cases/${a.caseId}`, 'order'), ...(d.notifs || [])],
    }), `${decision} application`, appId)
  }

  // ── What happened at a hearing (the client sees this) ──
  function recordHearing(caseId, { text, nextDate, date: heldOn }) {
    const c = caseById(caseId)
    const body = String(text || '').trim()
    if (!c || !body) return
    const today = addDays(0)
    const date = heldOn && heldOn <= today ? heldOn : c.nextHearing && c.nextHearing <= today ? c.nextHearing : today
    const h = { id: uid('H'), date, at: now(), by: actor.name, text: body, nextDate: nextDate || '' }
    change((d) => ({
      ...d,
      cases: d.cases.map((k) => {
        if (k.id !== caseId) return k
        const base = { ...k, hearingLog: [h, ...(k.hearingLog || [])], nextHearing: nextDate || '' }
        const next = stageOf(k) < 3 ? withStage(base, 'Hearing') : base
        return { ...next, timeline: [...(nextDate ? [tlLine(`Next hearing fixed for ${nice(nextDate)}`)] : []), tlLine(`Hearing held on ${nice(date)}`), ...(k.timeline || [])] }
      }),
      notifs: [note([c.lawyer?.email, clientMail(c)], `What happened at the hearing: ${c.title}${nextDate ? `. Next date ${nice(nextDate)}` : ''}`, `cases/${caseId}`, 'hearing'), ...(d.notifs || [])],
    }), 'Recorded hearing', caseId)
  }

  // ── Power of Attorney: the lawyer sends it, the client confirms ──
  function sendVakalat(caseId) {
    const c = caseById(caseId)
    if (!c || !clientMail(c)) return
    step(caseId, (k) => ({ ...k, vakalat: { status: 'Sent', at: now() } }), 'Sent the power of attorney to the client to confirm',
      [note([clientMail(c)], `Please confirm your lawyer’s power of attorney: ${c.title}`, 'cases', 'case')])
  }
  function answerVakalat(caseId, yes) {
    const c = caseById(caseId)
    if (!c || c.vakalat?.status !== 'Sent') return
    step(caseId, (k) => ({ ...k, vakalat: { ...k.vakalat, status: yes ? 'Confirmed' : 'Declined', answeredAt: now() } }),
      yes ? `${actor.name} confirmed the power of attorney` : `${actor.name} declined the power of attorney`,
      [note([c.lawyer?.email], `${actor.name} ${yes ? 'confirmed' : 'declined'} the power of attorney: ${c.title}`, `cases/${caseId}`, yes ? 'registered' : 'question')])
  }

  // ── More time: police (investigation) or forensic (examination) ask the judge ──
  const extensionsFor = (caseId) => (db.extensions || []).filter((x) => x.caseId === caseId)
  const extensionFor = (targetId) => (db.extensions || []).find((x) => x.targetId === targetId && x.status === 'Pending')

  function askExtension(kind, targetId, { newDue, reason }) {
    const target = kind === 'investigation' ? (db.investigations || []).find((x) => x.id === targetId) : db.requests.find((x) => x.id === targetId)
    const c = target && caseById(target.caseId)
    const why = String(reason || '').trim()
    if (!target || !c || !c.judge || !newDue || !why) return null
    const id = nextId(db.extensions, 'EXT')
    const x = { id, caseId: c.id, kind, targetId, from: actor, at: now(), status: 'Pending', currentDue: target.due, newDue, reason: why }
    change((d) => ({
      ...d,
      extensions: [x, ...(d.extensions || [])],
      cases: addLine(d.cases, c.id, `${actor.name} asked the court for more time on ${targetId}`),
      notifs: [note([c.judge.email], `More time asked for ${targetId}: ${c.title}`, `assigned/${c.id}`, 'request'), ...(d.notifs || [])],
    }), 'Asked for more time', id)
    return id
  }

  function decideExtension(extId, decision, text = '') {
    const x = (db.extensions || []).find((e) => e.id === extId)
    const c = x && caseById(x.caseId)
    if (!x || !c) return
    const allowed = decision === 'Allowed'
    const setDue = (list) => (list || []).map((t) => (t.id === x.targetId ? { ...t, due: x.newDue } : t))
    change((d) => ({
      ...d,
      extensions: d.extensions.map((e) => (e.id === extId ? { ...e, status: decision, note: text, decidedAt: now() } : e)),
      investigations: allowed && x.kind === 'investigation' ? setDue(d.investigations) : d.investigations,
      requests: allowed && x.kind === 'forensic' ? setDue(d.requests) : d.requests,
      cases: addLine(d.cases, x.caseId, allowed ? `The court gave more time for ${x.kind === 'forensic' ? 'the forensic report' : 'the police investigation'}, now due ${nice(x.newDue)}` : `The court refused more time for ${x.kind === 'forensic' ? 'the forensic report' : 'the police investigation'} (${x.targetId})`),
      notifs: [note([x.from.email], `More time ${allowed ? `allowed, new date ${nice(x.newDue)}` : 'refused'}: ${x.targetId}${text ? `. ${text}` : ''}`, x.kind === 'forensic' ? `requests/${x.targetId}` : `cases/${x.caseId}`, allowed ? 'registered' : 'question'), ...(d.notifs || [])],
    }), `${decision} more time`, extId)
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
        openCase, uploadDoc, toggleShare, updateCaseInfo, submitToCourt, registerCase, returnToLawyer, fixHearing, recordOrder, closeCase,
        addNote, sendMessage,
        investigationsFor, myInvestigations, orderInvestigation, submitInvestigationReport, reviewInvestigation,
        applicationsFor, fileApplication, decideApplication, recordHearing, sendVakalat, answerVakalat,
        extensionsFor, extensionFor, askExtension, decideExtension,
        asksFor, asksAwaitingJudge, sendToForensic, askForensic, resubmitForensic, decideForensic, dispatchToLab, inviteForensicRequest, shareReportWithCounsel, shareWithLab, sentToLab,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export const useCaseFile = () => useContext(Ctx)
