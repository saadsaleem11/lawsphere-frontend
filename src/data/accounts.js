import { users as seed } from './users'

const KEY = 'ls_registered'

function read() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export const getRegistered = read

export const allUsers = () => [...seed, ...read()]

export const emailTaken = (email) =>
  allUsers().some((u) => u.email.toLowerCase() === email.trim().toLowerCase())

// Demo only: the password is stored as plain text in this browser.
// The real backend must hash passwords and never keep them readable.
export function registerUser({ name, email, phone, password, role }) {
  const user = {
    id: Date.now(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    password,
    role,
  }
  try {
    localStorage.setItem(KEY, JSON.stringify([...read(), user]))
  } catch {
    // storage unavailable, the account lives in memory only
  }
  return user
}