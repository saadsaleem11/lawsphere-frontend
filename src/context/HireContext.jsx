import { createContext, useContext, useEffect, useState } from 'react'

const Ctx = createContext(null)
const KEY = 'ls_hire_requests'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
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