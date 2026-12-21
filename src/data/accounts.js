import { users as seed } from './users'

const KEY = 'ls_registered'
const DAY = 24 * 60 * 60 * 1000

function read() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
    return true
  } catch {
    return false
  }
}

const norm = (s = '') => s.trim().toLowerCase()

export const getRegistered = read

// Changed passwords, kept apart so the built-in demo accounts can change theirs too.
const PKEY = 'ls_passwords'
function passwords() {
  try {
    return JSON.parse(localStorage.getItem(PKEY) || '{}')
  } catch {
    return {}
  }
}

export const allUsers = () => {
  const changed = passwords()
  return [...seed, ...read()].map((u) => (changed[norm(u.email)] ? { ...u, password: changed[norm(u.email)] } : u))
}

// Demo only: the backend must check and hash passwords on the server.
// Returns an error message, or '' when the password was changed.
export function changePassword(email, current, next) {
  const u = findUser(email)
  if (!u) return 'Your account was not found.'
  if (u.password !== current) return 'The current password is not correct.'
  if (next.length < 8 || !/[A-Za-z]/.test(next) || !/\d/.test(next)) return 'Use at least 8 characters, with a letter and a number.'
  try {
    localStorage.setItem(PKEY, JSON.stringify({ ...passwords(), [norm(email)]: next }))
  } catch {
    return 'Could not save the new password in this browser.'
  }
  return ''
}

export const findUser = (email) => allUsers().find((u) => norm(u.email) === norm(email))

export const emailTaken = (email) => !!findUser(email)

export const cnicDigits = (c = '') => c.replace(/\D/g, '')

export const cnicTaken = (cnic) => {
  const d = cnicDigits(cnic)
  return !!d && allUsers().some((u) => cnicDigits(u.cnic) === d)
}

// Days until a date (YYYY-MM-DD). Negative means the date has passed.
export function daysLeft(dateStr) {
  if (!dateStr) return Infinity
  const end = new Date(`${dateStr}T23:59:59`)
  return Math.ceil((end.getTime() - Date.now()) / DAY)
}

// active | pending | rejected | expired
// Clients and the built-in demo accounts are always active.
export function accountStatus(user) {
  if (!user) return 'active'
  const fresh = findUser(user.email) || user
  if (fresh.role !== 'lawyer') return 'active'
  const status = fresh.status || 'active'
  if (status === 'active' && fresh.licence?.expiry && daysLeft(fresh.licence.expiry) < 0) return 'expired'
  return status
}

// Demo only: the password, CNIC and photos are stored in this browser.
// The real backend must hash passwords and keep personal data encrypted on the server.
export function registerUser({ name, email, phone, password, role, cnic, selfie, licence, cnicCard }) {
  const user = {
    id: Date.now(),
    name: name.trim(),
    email: norm(email),
    phone: phone.trim(),
    cnic: cnic.trim(),
    password,
    role,
    selfie: selfie || null,
    // Read from a CNIC photo at sign-up, when the person scanned one.
    cnicCard: cnicCard || null,
    verified: { email: true, phone: true, face: !!selfie },
    createdAt: new Date().toISOString(),
    status: role === 'lawyer' ? 'pending' : 'active',
  }
  if (role === 'lawyer') user.licence = { ...licence, submittedAt: new Date().toISOString() }

  if (!write([...read(), user])) {
    // Browser storage is full: keep the account without the pictures.
    write([...read(), { ...user, selfie: null, cnicCard: user.cnicCard && { ...user.cnicCard, photo: null }, licence: user.licence && { ...user.licence, file: null } }])
  }
  return user
}

export function updateUser(email, changes) {
  const list = read()
  const i = list.findIndex((u) => norm(u.email) === norm(email))
  if (i < 0) return null
  list[i] = { ...list[i], ...changes }
  write(list)
  return list[i]
}

export const registeredLawyers = () => read().filter((u) => u.role === 'lawyer')

export const approveLawyer = (email) =>
  updateUser(email, { status: 'active', rejectReason: null, reviewedAt: new Date().toISOString() })

export const rejectLawyer = (email, reason) =>
  updateUser(email, { status: 'rejected', rejectReason: reason, reviewedAt: new Date().toISOString() })

export function renewLicence(email, licence) {
  const current = findUser(email)
  return updateUser(email, {
    status: 'pending',
    rejectReason: null,
    licence: { ...current?.licence, ...licence, renewal: true, submittedAt: new Date().toISOString() },
  })
}
