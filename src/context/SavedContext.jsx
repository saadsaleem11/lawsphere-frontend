import { createContext, useContext, useEffect, useState } from 'react'

const Ctx = createContext(null)
const KEY = 'ls_saved'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function SavedProvider({ children }) {
  const [ids, setIds] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids))
    } catch {
      // storage unavailable, the list lives in memory only
    }
  }, [ids])

  const isSaved = (id) => ids.includes(id)
  const toggle = (id) => setIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))

  return <Ctx.Provider value={{ ids, isSaved, toggle }}>{children}</Ctx.Provider>
}

export const useSaved = () => useContext(Ctx)