import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)
const KEY = 'ls_session'

// Reads a saved session so a page refresh keeps the user signed in.
function restore() {
  try {
    const raw = localStorage.getItem(KEY) || sessionStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(restore)

  // remember = true: stay signed in after the browser closes.
  // remember = false: stay signed in only until this tab or browser is closed.
  const setUser = (u, remember = true) => {
    try {
      localStorage.removeItem(KEY)
      sessionStorage.removeItem(KEY)
      if (u) {
        const safe = { ...u }
        delete safe.password // never keep the password in the session
        delete safe.selfie // the face photo is large and not needed here
        ;(remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(safe))
      }
    } catch {
      // storage unavailable, the session lasts until refresh
    }
    setUserState(u)
  }

  const logout = () => setUser(null)

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)