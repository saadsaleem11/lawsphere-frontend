import { createContext, useContext, useEffect, useState } from 'react'
import { useLawyerData } from './LawyerDataContext'

const Ctx = createContext(null)
const READ_KEY = 'ls_read_notifs'
const DAY = 86400000

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const daysUntil = (date, today) => Math.round((new Date(date) - new Date(today)) / DAY)

export function NotificationsProvider({ children }) {
  const { cases } = useLawyerData()
  const [readIds, setReadIds] = useState(() => loadJson(READ_KEY, []))

  useEffect(() => {
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(readIds))
    } catch {
      // storage unavailable, read state lives in memory only
    }
  }, [readIds])

  const today = new Date().toISOString().slice(0, 10)
  const open = cases.filter((c) => c.nextHearing && c.status !== 'Closed')

  const hearings = open
    .map((c) => ({ c, d: daysUntil(c.nextHearing, today) }))
    .filter(({ d }) => d >= 0 && d <= 7)
    .sort((a, b) => a.d - b.d)
    .map(({ c, d }) => ({
      id: `hearing-${c.id}-${c.nextHearing}`,
      type: 'hearing',
      title: `Hearing ${d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`}`,
      text: `${c.title} · ${c.court || 'Court not set'}`,
      date: c.nextHearing,
      link: '/lawyer/hearings',
    }))

  const overdue = open
    .filter((c) => daysUntil(c.nextHearing, today) < 0)
    .map((c) => ({
      id: `overdue-${c.id}-${c.nextHearing}`,
      type: 'overdue',
      title: 'Hearing date has passed',
      text: `${c.title}: update the next hearing date or close the case.`,
      date: c.nextHearing,
      link: '/lawyer/cases',
    }))

  const docs = loadJson('ls_documents', [])
    .slice(0, 3)
    .map((d) => ({
      id: `doc-${d.id}`,
      type: 'document',
      title: 'Document processed',
      text: d.name,
      date: d.date,
      link: '/lawyer/research?tab=uploads',
    }))

  const items = [...hearings, ...overdue, ...docs].map((n) => ({ ...n, read: readIds.includes(n.id) }))
  const unread = items.filter((n) => !n.read).length

  const markRead = (id) => setReadIds((l) => (l.includes(id) ? l : [...l, id]))
  const markAllRead = () => setReadIds((l) => [...new Set([...l, ...items.map((n) => n.id)])])

  return <Ctx.Provider value={{ items, unread, markRead, markAllRead }}>{children}</Ctx.Provider>
}

export const useNotifications = () => useContext(Ctx)