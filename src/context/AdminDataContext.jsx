import { createContext, useContext, useEffect, useState } from 'react'
import { addDays, todayStr } from '../utils/dates'
import { useAuth } from './AuthContext'

const Ctx = createContext(null)
const KEY = 'ls_admin_db'

const uid = () => Date.now() + Math.floor(Math.random() * 1000)
const time = () => new Date().toTimeString().slice(0, 5)

export const ROLES = ['lawyer', 'client', 'judge', 'police', 'forensic', 'admin']
export const PERMISSIONS = [
  'Browse case-law library',
  'Use AI legal research',
  'Upload documents',
  'Manage own cases',
  'View assigned court cases',
  'Issue orders and judgments',
  'Register FIRs',
  'Submit forensic requests',
  'Write forensic reports',
  'Manage users',
  'View audit logs',
]

// Which role may do what, before the administrator changes anything.
const DEFAULT_PERMS = {
  lawyer: ['Browse case-law library', 'Use AI legal research', 'Upload documents', 'Manage own cases'],
  client: ['Manage own cases', 'Upload documents'],
  judge: ['Browse case-law library', 'Use AI legal research', 'View assigned court cases', 'Issue orders and judgments'],
  police: ['Use AI legal research', 'Upload documents', 'Register FIRs', 'Submit forensic requests'],
  forensic: ['Upload documents', 'Write forensic reports'],
  admin: ['Browse case-law library', 'Manage users', 'View audit logs'],
}

// Reads the suspended list without the provider, so the login page can check it.
export function isSuspended(email) {
  try {
    const db = JSON.parse(localStorage.getItem(KEY) || '{}')
    return (db.suspended || []).includes(String(email).trim().toLowerCase())
  } catch {
    return false
  }
}

function seed() {
  return {
    suspended: [],
    verifications: [
      { id: 1, name: 'Adv. Example Lawyer F', email: 'lawyer.f@example.com', role: 'lawyer', credential: 'Bar council licence', number: 'PBC-2019-4471', docs: ['Bar licence.pdf', 'CNIC.jpg'], submitted: addDays(-2), status: 'Pending', note: '' },
      { id: 2, name: 'Insp. Example Officer G', email: 'officer.g@example.com', role: 'police', credential: 'Police service card', number: 'RWP-5521', docs: ['Service card.jpg', 'Posting order.pdf'], submitted: addDays(-1), status: 'Pending', note: '' },
      { id: 3, name: 'Example Analyst H', email: 'analyst.h@example.com', role: 'forensic', credential: 'Laboratory employee ID', number: 'PFSA-0302', docs: ['Employee ID.pdf'], submitted: addDays(-4), status: 'Pending', note: '' },
      { id: 4, name: 'Adv. Example Lawyer J', email: 'lawyer.j@example.com', role: 'lawyer', credential: 'Bar council licence', number: 'PBC-2015-1102', docs: ['Bar licence.pdf'], submitted: addDays(-12), status: 'Approved', note: 'Licence checked with the bar council.' },
    ],
    perms: DEFAULT_PERMS,
    dataset: [
      { id: 101, title: 'State v. Example Party K', court: 'Lahore High Court', citation: '2024 PCrLJ 310', year: 2024, language: 'EN', added: addDays(-1), status: 'Processing' },
      { id: 102, title: 'Example Party L v. Example Party M', court: 'Islamabad High Court', citation: '2023 CLC 905', year: 2023, language: 'EN', added: addDays(-3), status: 'Queued' },
      { id: 103, title: 'Example Party N v. State', court: 'Supreme Court of Pakistan', citation: '2022 SCMR 77', year: 2022, language: 'EN', added: addDays(-6), status: 'Failed', error: 'Scanned PDF has no readable text. Run OCR and upload again.' },
    ],
    jobs: [
      { id: 1, name: 'Full re-index of the case-law collection', started: addDays(-7), status: 'Completed', docs: 8 },
    ],
    policy: { maxMb: 50, types: ['pdf', 'docx', 'jpg', 'png'], retentionYears: 10, encrypt: true, virusScan: true },
    announcements: [
      { id: 1, title: 'Planned maintenance', body: 'LawSphere will be unavailable on Sunday from 1 am to 3 am for updates.', audience: 'All users', date: addDays(-1), active: true },
      { id: 2, title: 'Urdu judgments added', body: 'New Urdu judgments from the Lahore High Court are now searchable.', audience: 'lawyer', date: addDays(-9), active: false },
    ],
    alerts: [
      { id: 1, kind: 'Security', text: '5 failed sign-in attempts for judge@lawsphere.pk from a new device.', date: addDays(0), resolved: false },
      { id: 2, kind: 'Error', text: 'Document processing failed for 2022 SCMR 77 (no readable text).', date: addDays(-6), resolved: false },
      { id: 3, kind: 'Security', text: 'Password reset requested for police@lawsphere.pk.', date: addDays(-3), resolved: true },
    ],
    settings: { siteName: 'LawSphere', supportEmail: 'support@lawsphere.pk', defaultLanguage: 'en', sessionMinutes: 30, minPassword: 8, twoFactor: 'Officials only', registrationOpen: true, maintenance: false },
    audit: [
      { id: 1, date: addDays(-1), time: '09:12', actor: 'System Admin', action: 'Approved verification', target: 'Adv. Example Lawyer J', severity: 'Info' },
      { id: 2, date: addDays(-1), time: '11:40', actor: 'judge@lawsphere.pk', action: 'Viewed confidential case file', target: 'CR-2026-014', severity: 'Notice' },
      { id: 3, date: addDays(0), time: '08:05', actor: 'Unknown', action: 'Failed sign-in (5 attempts)', target: 'judge@lawsphere.pk', severity: 'Warning' },
      { id: 4, date: addDays(-3), time: '15:22', actor: 'police@lawsphere.pk', action: 'Shared records with Court', target: 'FIR-097/2026', severity: 'Notice' },
      { id: 5, date: addDays(-6), time: '10:00', actor: 'System', action: 'Document processing failed', target: '2022 SCMR 77', severity: 'Warning' },
    ],
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...seed(), ...JSON.parse(raw) } : seed()
  } catch {
    return seed()
  }
}

export function AdminDataProvider({ children }) {
  const { user } = useAuth()
  const [db, setDb] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db))
    } catch {
      // storage unavailable, data lives in memory only
    }
  }, [db])

  const actor = user?.name || 'Administrator'
  const entry = (action, target, severity = 'Info') => ({ id: uid(), date: todayStr(), time: time(), actor, action, target, severity })

  // Every change made through these helpers is written to the audit log.
  const audit = (action, target, severity) => setDb((d) => ({ ...d, audit: [entry(action, target, severity), ...d.audit] }))
  const add = (kind, item, action, target) => {
    const full = { id: uid(), ...item }
    setDb((d) => ({ ...d, [kind]: [full, ...d[kind]], audit: [entry(action, target), ...d.audit] }))
    return full
  }
  const update = (kind, id, patch, action, target, severity) =>
    setDb((d) => ({ ...d, [kind]: d[kind].map((x) => (x.id === id ? { ...x, ...patch } : x)), audit: [entry(action, target, severity), ...d.audit] }))
  const remove = (kind, id, action, target) =>
    setDb((d) => ({ ...d, [kind]: d[kind].filter((x) => x.id !== id), audit: [entry(action, target, 'Notice'), ...d.audit] }))
  const setObject = (kind, patch, action) =>
    setDb((d) => ({ ...d, [kind]: { ...d[kind], ...patch }, audit: [entry(action, Object.keys(patch).join(', '), 'Notice'), ...d.audit] }))

  const setSuspended = (email, on) =>
    setDb((d) => ({
      ...d,
      suspended: on ? [...new Set([...d.suspended, email.toLowerCase()])] : d.suspended.filter((e) => e !== email.toLowerCase()),
      audit: [entry(on ? 'Suspended account' : 'Reactivated account', email, on ? 'Warning' : 'Info'), ...d.audit],
    }))

  const setPerm = (role, perm, on) =>
    setDb((d) => {
      const list = d.perms[role] || []
      return {
        ...d,
        perms: { ...d.perms, [role]: on ? [...new Set([...list, perm])] : list.filter((p) => p !== perm) },
        audit: [entry(on ? 'Granted permission' : 'Removed permission', `${role}: ${perm}`, 'Notice'), ...d.audit],
      }
    })
  const resetPerms = () => setDb((d) => ({ ...d, perms: DEFAULT_PERMS, audit: [entry('Reset permissions to defaults', 'All roles', 'Notice'), ...d.audit] }))

  return (
       <Ctx.Provider value={{ ...db, add, update, remove, setObject, setSuspended, setPerm, resetPerms }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAdminData = () => useContext(Ctx)