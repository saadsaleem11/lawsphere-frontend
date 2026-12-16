import { createContext, useContext, useEffect, useState } from 'react'

const Ctx = createContext(null)

const seedClients = [
  { id: 1, name: 'Example Client One', phone: '0300-0000001', email: 'client1@example.com' },
  { id: 2, name: 'Example Client Two', phone: '0300-0000002', email: 'client2@example.com' },
]

const seedCases = [
  { id: 1, title: 'State v. Example Party A', type: 'Criminal', court: 'Lahore High Court', status: 'In progress', clientId: 1, nextHearing: '2026-10-28' },
  { id: 2, title: 'Example Tenancy Dispute', type: 'Civil', court: 'Civil Court, Rawalpindi', status: 'Awaiting hearing', clientId: 2, nextHearing: '2026-10-30' },
]

function load(key, seed) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : seed
  } catch {
    return seed
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage unavailable, data lives in memory only
  }
}

const nextId = (list) => list.reduce((m, x) => Math.max(m, x.id), 0) + 1

export function LawyerDataProvider({ children }) {
  const [clients, setClients] = useState(() => load('ls_clients', seedClients))
  const [cases, setCases] = useState(() => load('ls_cases', seedCases))

  useEffect(() => save('ls_clients', clients), [clients])
  useEffect(() => save('ls_cases', cases), [cases])

  const value = {
    clients,
    cases,
       addClient: (c) => {
      const id = nextId(clients)
      setClients((l) => [...l, { ...c, id }])
      return id
    },
    updateClient: (c) => setClients((l) => l.map((x) => (x.id === c.id ? c : x))),
    deleteClient: (id) => {
      setClients((l) => l.filter((x) => x.id !== id))
      setCases((l) => l.map((x) => (x.clientId === id ? { ...x, clientId: null } : x)))
    },
       addCase: (c) => {
      const id = nextId(cases)
      setCases((l) => [...l, { ...c, id }])
      return id
    },
    updateCase: (c) => setCases((l) => l.map((x) => (x.id === c.id ? c : x))),
    deleteCase: (id) => setCases((l) => l.filter((x) => x.id !== id)),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useLawyerData = () => useContext(Ctx)