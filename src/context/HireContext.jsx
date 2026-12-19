import { createContext, useContext, useEffect, useState } from 'react'

const Ctx = createContext(null)
const KEY = 'ls_hire_requests_v2'

const ago = (h) => new Date(Date.now() - h * 3600000).toISOString()
const ayesha = { name: 'Ayesha Khan', email: 'lawyer@lawsphere.pk' }

// Two waiting requests so the lawyer's Requests page is not empty in the demo.
const SEED = [
  { id: 101, client: { name: 'Hamza Ali', email: 'hamza.ali@example.com' }, lawyer: ayesha, title: 'Bail for my brother', type: 'Criminal', description: 'My brother was arrested yesterday in Rawalpindi on a theft complaint. We need a bail application filed quickly.', status: 'Pending', createdAt: ago(1) },
  { id: 102, client: { name: 'Nida Butt', email: 'nida.butt@example.com' }, lawyer: ayesha, title: 'Custody of my daughter', type: 'Family', description: 'I am separated from my husband and want to apply for custody of my six-year-old daughter.', status: 'Pending', createdAt: ago(5) },
]

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : SEED
  } catch {
    return SEED
  }
}

export function HireProvider({ children }) {
  const [requests, setRequests] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(requests))
    } catch {
      // storage unavailable, requests live in memory only
    }
  }, [requests])

  const createRequest = (r) =>
    setRequests((l) => [{ ...r, id: Date.now(), status: 'Pending', createdAt: new Date().toISOString() }, ...l])
  const setStatus = (id, status) => setRequests((l) => l.map((r) => (r.id === id ? { ...r, status } : r)))
  const cancel = (id) => setRequests((l) => l.filter((r) => r.id !== id))

  return <Ctx.Provider value={{ requests, createRequest, setStatus, cancel }}>{children}</Ctx.Provider>
}

export const useHire = () => useContext(Ctx)